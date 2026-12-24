"use client";

import { useMemo } from "react";

/**
 * Escapes HTML special characters so user/AI text never renders as raw HTML
 * (prevents XSS). Performed before any markdown is converted to elements.
 */
const escapeHtml = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const SAFE_URL_PREFIXES = ["http://", "https://", "mailto:"];

function isSafeUrl(url: string): boolean {
  const lower = url.trim().toLowerCase();
  return SAFE_URL_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

/**
 * A token produced by the inline tokenizer.
 */
type InlineToken =
  | { type: "text"; value: string }
  | { type: "strong"; children: InlineToken[] }
  | { type: "em"; children: InlineToken[] }
  | { type: "code"; value: string }
  | { type: "link"; href: string; children: InlineToken[] };

/**
 * Tokenizes inline markdown into a tree of safe InlineToken nodes. HTML is
 * escaped first so no raw tags can be injected. Supports bold (** / __),
 * italic (* / _), inline code (` `), and links ([text](url)).
 */
function tokenizeInline(text: string): InlineToken[] {
  const escaped = escapeHtml(text);
  const tokens: InlineToken[] = [];
  let i = 0;

  while (i < escaped.length) {
    const ch = escaped[i];

    // Links: [text](url)
    if (ch === "[") {
      const closeBracket = escaped.indexOf("]", i + 1);
      if (closeBracket !== -1 && escaped[closeBracket + 1] === "(") {
        const closeParen = escaped.indexOf(")", closeBracket + 2);
        if (closeParen !== -1) {
          const label = escaped.slice(i + 1, closeBracket);
          const href = escaped.slice(closeBracket + 2, closeParen);
          tokens.push({
            type: "link",
            href: isSafeUrl(href) ? href : "#",
            children: tokenizeInline(label),
          });
          i = closeParen + 1;
          continue;
        }
      }
      tokens.push({ type: "text", value: ch });
      i++;
      continue;
    }

    // Inline code: `code`
    if (ch === "`") {
      const closeBacktick = escaped.indexOf("`", i + 1);
      if (closeBacktick !== -1) {
        tokens.push({ type: "code", value: escaped.slice(i + 1, closeBacktick) });
        i = closeBacktick + 1;
        continue;
      }
      tokens.push({ type: "text", value: ch });
      i++;
      continue;
    }

    // Bold: **strong**
    if (escaped.startsWith("**", i)) {
      const close = escaped.indexOf("**", i + 2);
      if (close !== -1) {
        tokens.push({
          type: "strong",
          children: tokenizeInline(escaped.slice(i + 2, close)),
        });
        i = close + 2;
        continue;
      }
      tokens.push({ type: "text", value: ch });
      i++;
      continue;
    }

    // Bold: __strong__
    if (escaped.startsWith("__", i)) {
      const close = escaped.indexOf("__", i + 2);
      if (close !== -1) {
        tokens.push({
          type: "strong",
          children: tokenizeInline(escaped.slice(i + 2, close)),
        });
        i = close + 2;
        continue;
      }
      tokens.push({ type: "text", value: ch });
      i++;
      continue;
    }

    // Italic: *em*
    if (ch === "*") {
      const close = escaped.indexOf("*", i + 1);
      if (close !== -1 && close > i + 1) {
        tokens.push({ type: "em", children: tokenizeInline(escaped.slice(i + 1, close)) });
        i = close + 1;
        continue;
      }
      tokens.push({ type: "text", value: ch });
      i++;
      continue;
    }

    // Italic: _em_
    if (ch === "_") {
      const close = escaped.indexOf("_", i + 1);
      if (close !== -1 && close > i + 1) {
        tokens.push({ type: "em", children: tokenizeInline(escaped.slice(i + 1, close)) });
        i = close + 1;
        continue;
      }
      tokens.push({ type: "text", value: ch });
      i++;
      continue;
    }

    tokens.push({ type: "text", value: ch });
    i++;
  }

  return tokens;
}

function renderInline(tokens: InlineToken[]): React.ReactNode {
  return tokens.map((token, idx) => {
    switch (token.type) {
      case "text":
        return token.value;
      case "strong":
        return <strong key={idx}>{renderInline(token.children)}</strong>;
      case "em":
        return <em key={idx}>{renderInline(token.children)}</em>;
      case "code":
        return (
          <code key={idx} className="rounded bg-[#FBF8F2] px-1 py-0.5 text-[#0F3B3A] text-xs">
            {token.value}
          </code>
        );
      case "link":
        return (
          <a
            key={idx}
            href={token.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0F3B3A] underline underline-offset-2 hover:text-[#0F3B3A]/80"
          >
            {renderInline(token.children)}
          </a>
        );
    }
  });
}

interface Block {
  type: "paragraph" | "heading" | "code" | "list";
  level?: 1 | 2 | 3;
  ordered?: boolean;
  items?: string[];
  content?: string;
}

/**
 * Splits raw markdown text into blocks: headings, fenced code blocks, lists,
 * and paragraphs. HTML is escaped inside each block's content.
 */
function splitBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  const lines = text.split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (/^```/.test(line)) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push({ type: "code", content: codeLines.join("\n") });
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      blocks.push({
        type: "heading",
        level: headingMatch[1].length as 1 | 2 | 3,
        content: headingMatch[2],
      });
      i++;
      continue;
    }

    // List run (bullet or numbered)
    if (/^(\s*)([-*+]|\d+\.)\s+/.test(line)) {
      const isOrdered = /^\d+\./.test(line.trim());
      const items: string[] = [];
      while (i < lines.length && /^(\s*)([-*+]|\d+\.)\s+/.test(lines[i])) {
        const m = lines[i].match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
        items.push(m ? m[3] : "");
        i++;
      }
      blocks.push({ type: "list", ordered: isOrdered, items });
      continue;
    }

    // Paragraph (collect until blank line or block boundary)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^```/.test(lines[i]) &&
      !/^(#{1,3})\s+/.test(lines[i]) &&
      !/^(\s*)([-*+]|\d+\.)\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: "paragraph", content: paraLines.join(" ") });
    }
    if (i < lines.length && lines[i].trim() === "") {
      i++;
    }
  }

  return blocks;
}

function renderBlock(block: Block, idx: number): React.ReactNode {
  switch (block.type) {
    case "heading": {
      const Tag: "h1" | "h2" | "h3" =
        block.level === 1 ? "h1" : block.level === 2 ? "h2" : "h3";
      const className =
        block.level === 1
          ? "text-lg font-semibold text-[#1C2321] mb-2"
          : block.level === 2
            ? "text-base font-semibold text-[#1C2321] mb-2"
            : "text-sm font-semibold text-[#1C2321] mb-1";
      return (
        <Tag className={className} key={idx}>
          {renderInline(tokenizeInline(block.content!))}
        </Tag>
      );
    }
    case "code":
      return (
        <pre
          key={idx}
          className="rounded-lg border border-[#E6E1D6] bg-[#FBF8F2] p-3 text-xs font-mono text-[#1C2321] overflow-x-auto my-2"
        >
          <code>{block.content}</code>
        </pre>
      );
    case "list":
      return (
        <ul
          key={idx}
          className={cn(
            block.ordered ? "list-decimal" : "list-disc",
            "pl-4 my-1 text-sm leading-relaxed text-[#1C2321] space-y-1",
          )}
        >
          {block.items!.map((item, itemIdx) => (
            <li key={itemIdx}>{renderInline(tokenizeInline(item))}</li>
          ))}
        </ul>
      );
    case "paragraph":
      return (
        <div key={idx} className="my-1">
          {renderInline(tokenizeInline(block.content!))}
        </div>
      );
  }
}

function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function MarkdownRenderer({ text }: { text: string }) {
  const blocks = useMemo(() => splitBlocks(text), [text]);
  return (
    <div className="prose-sm text-sm leading-relaxed">
      {blocks.map((block, idx) => renderBlock(block, idx))}
    </div>
  );
}
