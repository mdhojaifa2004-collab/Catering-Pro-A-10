"use client";

import { useMemo } from "react";

/**
 * Escapes HTML special characters so user/AI text never renders as raw HTML
 * (prevents XSS). Performed before any markdown is converted to HTML.
 */
const escapeHtml = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

/**
 * Converts a plain-text markdown string into a React element tree with safe,
 * XSS-free rendering. Supports:
 * - Headings (#, ##, ###)
 * - Bold (**text** / __text__)
 * - Italic (*text* / _text_)
 * - Inline code (`code`)
 * - Code blocks (```fenced```)
 * - Bullet lists (- item)
 * - Numbered lists (1. item)
 * - Links ([text](url))
 * - Line breaks
 * - Bangla / English text (treated as regular text, no special handling needed)
 *
 * HTML is escaped first so no raw tags can be injected.
 */
export function MarkdownRenderer({ text }: { text: string }) {
  const elements = useMemo(() => renderMarkdown(text), [text]);
  return <div className="prose-sm text-sm leading-relaxed">{elements}</div>;
}

function renderMarkdown(text: string): React.ReactNode {
  // Split into blocks separated by blank lines, preserving code blocks intact.
  const blocks = splitBlocks(text);
  return (
    <>
      {blocks.map((block, i) => {
        if (block.isCodeBlock) {
          return (
            <pre key={i} className="rounded-lg border border-[#E6E1D6] bg-[#FBF8F2] p-3 text-xs font-mono text-[#1C2321] overflow-x-auto my-2">
              <code>{block.content}</code>
            </pre>
          );
        }
        return <div key={i} className="my-1">{renderInline(block.content)}</div>;
      })}
    </>
  );
}

interface Block {
  content: string;
  isCodeBlock: boolean;
}

function splitBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  const lines = text.split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (/^```/.test(line)) {
      const fence = line.match(/^```(\w*)/)?.[1] ?? "";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push({ content: codeLines.join("\n"), isCodeBlock: true });
      continue;
    }

    // Collect a paragraph until a blank line or a fenced code block.
    const paraLines: string[] = [];
    while (i < lines.length && lines[i].trim() !== "" && !/^```/.test(lines[i])) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ content: paraLines.join(" "), isCodeBlock: false });
    }
    if (i < lines.length && lines[i].trim() === "") {
      i++; // skip blank line
    }
  }

  return blocks;
}

function renderInline(text: string): React.ReactNode {
  // Headings
  const headingMatch = text.match(/^(#{1,3})\s+(.*)$/);
  if (headingMatch) {
    const level = headingMatch[1].length as 1 | 2 | 3;
    const inner = headingMatch[2];
    const Tag = level === 1 ? "h1" : level === 2 ? "h2" : "h3";
    const className =
      level === 1
        ? "text-lg font-semibold text-[#1C2321] mb-1"
        : level === 2
          ? "text-base font-semibold text-[#1C2321] mb-1"
          : "text-sm font-semibold text-[#1C2321] mb-1";
    return (
      <Tag className={className}>
        {renderInline(inner)}
      </Tag>
    );
  }

  // Bullet / numbered list lines handled at block level for proper list grouping.
  const listMatch = text.match /^(\s*)([-*+]|\d+\.)\s+(.*)$/;
  if (listMatch) {
    const marker = listMatch[2];
    const itemText = listMatch[3];
    const isOrdered = /^\d+\.$/.test(marker);
    return (
      <li className="my-0.5 pl-2 list-disc list-inside text-sm leading-relaxed text-[#1C2321]">
        {renderInline(itemText)}
      </li>
    );
  }

  // Escape HTML first, then convert markdown syntax to elements on escaped text.
  const escaped = escapeHtml(text);

  // Links: [text](url) — validate URL scheme to avoid javascript: XSS.
  const linked = escaped.replace(
    /\[([^\]]*)\]\(([^)]+)\)/g,
    (_match, label: string, url: string) => {
      const safeUrl = isSafeUrl(url) ? url : "#";
      return (
        <a key={url} href={safeUrl} target="_blank" rel="noopener noreferrer" className="text-[#0F3B3A] underline underline-offset-2 hover:text-[#0F3B3A]/80">
          {renderInline(label)}
        </a>
      );
    },
  ) as unknown as string;

  // Bold: **text** or __text__
  let withBold = linked
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/__(.+?)__/g, "<strong>$1</strong>");

  // Italic: *text* or _text_ (avoid matching inside strong tags already converted)
  let withItalic = withBold.replace(/\*(.+?)\*/g, "<em>$1</em>");

  // Inline code: `code`
  let withCode = withItalic.replace(/`([^`]+)`/g, "<code>$1</code>");

  // Convert HTML-like placeholder tokens back to React elements safely.
  return htmlToReact(withCode);
}

const SAFE_URL_PREFIXES = ["http://", "https://", "mailto:"];

function isSafeUrl(url: string): boolean {
  const lower = url.trim().toLowerCase();
  return SAFE_URL_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

/**
 * Converts a small, trusted subset of HTML (strong, em, code, a) produced by
 * the markdown converter back into React elements. Everything else is rendered
 * as escaped text, so no raw HTML ever reaches the DOM.
 */
function htmlToReact(html: string): React.ReactNode {
  const result: React.ReactNode[] = [];
  let rest = html;

  const tagRegex = /<(strong|em|code|a)([^>]*)>([\s\S]*?)<\/\1>|<([^>]+)>/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  // eslint-disable-next-line no-cond-assign
  while ((match = tagRegex.exec(rest))) {
    const [full, tag, attrs, inner, orphanTag] = match;

    if (orphanTag) {
      // Not a trusted tag: emit everything up to it as text, then the tag text.
      result.push(rest.slice(lastIndex, match.index));
      result.push(escapeHtml(full));
      lastIndex = match.index + full.length;
      continue;
    }

    result.push(rest.slice(lastIndex, match.index));

    const innerNodes = htmlToReact(inner);
    let element: React.ReactElement;

    if (tag === "a") {
      const hrefMatch = attrs.match(/href="([^"]*)"/);
      const href = hrefMatch ? hrefMatch[1] : "#";
      element = (
        <a
          key={match.index}
          href={isSafeUrl(href) ? href : "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#0F3B3A] underline underline-offset-2 hover:text-[#0F3B3A]/80"
        >
          {innerNodes}
        </a>
      );
    } else if (tag === "strong") {
      element = <strong key={match.index}>{innerNodes}</strong>;
    } else if (tag === "em") {
      element = <em key={match.index}>{innerNodes}</em>;
    } else {
      element = <code key={match.index}>{innerNodes}</code>;
    }

    result.push(element);
    lastIndex = match.index + full.length;
  }

  result.push(rest.slice(lastIndex));

  return result.length === 1 && typeof result[0] === "string"
    ? result[0]
    : result;
}
