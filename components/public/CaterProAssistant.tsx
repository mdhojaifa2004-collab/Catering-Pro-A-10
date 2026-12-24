"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, MessageSquare, Send, Sparkles, User, X } from "lucide-react";
import { sendChatRequest, type ChatMessage } from "@/app/Ai-chat-boot/chat.rout";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { useSession } from "@/lib/auth-client";
import { resolveRole, type AuthUser } from "@/lib/auth-user";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

type AssistantRole = Role | "guest";

const ROLE_GREETINGS: Record<AssistantRole, string> = {
  admin:
    "Hello Admin! I'm CaterPro Assistant. Ask me about platform users, managers, bookings, packages, payments, or analytics.",
  manager:
    "Hello! I'm your CaterPro Assistant. Ask me about your packages, booking requests, event status, or revenue.",
  customer:
    "Hello! I'm your CaterPro Assistant. Ask me about catering packages, menus, your bookings, payments, or event tracking!",
  guest:
    "Hello! I'm CaterPro Assistant. Ask me about CaterPro services, catering packages, menus, and public pricing. Sign in for help with your bookings, payments, or dashboard.",
};

const ROLE_SUGGESTIONS: Record<AssistantRole, string[]> = {
  admin: [
    "Summarize platform users, managers and packages",
    "Show booking status and revenue analytics",
    "Which packages have the most bookings?",
  ],
  manager: [
    "Summarize my packages and booking requests",
    "What is my revenue this month?",
    "Which upcoming events need attention?",
  ],
  customer: [
    "Recommend packages for my guest count",
    "What is the status of my bookings?",
    "Show my payment history and upcoming events",
  ],
  guest: [
    "What catering packages do you have?",
    "Tell me about wedding menus & pricing",
    "How do I book an event?",
    "What is the minimum guest count?",
  ],
};

const ROLE_PLACEHOLDERS: Record<AssistantRole, string> = {
  admin: "Ask about users, managers, bookings, packages...",
  manager: "Ask about your packages, requests, events, revenue...",
  customer: "Ask about packages, menus, bookings, payments...",
  guest: "Ask about CaterPro, packages, menus, pricing...",
};

interface CaterProAssistantProps {
  /**
   * Dashboard role used only for greeting/prompt suggestions.
   * Authorization always happens server-side from the verified session token.
   */
  role?: Role;
}

export function CaterProAssistant({ role }: CaterProAssistantProps) {
  const { data: session } = useSession();
  const sessionUser = session?.user as AuthUser | undefined;
  const sessionRole = sessionUser ? resolveRole(sessionUser) : null;
  const effectiveRole: AssistantRole = role ?? sessionRole ?? "guest";
  const isCustomerDashboard = role === "customer";

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, messages]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend ?? input;
    if (!text.trim() || loading) return;

    const userMessage = text.trim();
    if (!textToSend) setInput("");

    const updatedMessages: ChatMessage[] = [...messages, { role: "user", content: userMessage }];
    // Append an empty assistant bubble; streamed chunks fill it in as they arrive.
    setMessages([...updatedMessages, { role: "model", content: "" }]);
    setLoading(true);

    let streamedText = "";
    try {
      const { response, error } = await sendChatRequest(userMessage, {
        onChunk: (chunk) => {
          streamedText += chunk;
          setMessages([...updatedMessages, { role: "model", content: streamedText }]);
        },
      });
      if (response?.message) {
        setMessages([
          ...updatedMessages,
          {
            role: "model",
            content: error ? `${response.message}\n\n${error}` : response.message,
          },
        ]);
      } else if (streamedText) {
        setMessages([
          ...updatedMessages,
          {
            role: "model",
            content: `${streamedText}\n\n${error || "The response was interrupted. Please try again."}`,
          },
        ]);
      } else {
        setMessages([
          ...updatedMessages,
          {
            role: "model",
            content:
              error ||
              "I'm sorry, I couldn't reach the AI service right now. Please try again.",
          },
        ]);
      }
    } catch {
      setMessages([
        ...updatedMessages,
        {
          role: "model",
          content: streamedText
            ? `${streamedText}\n\nAn error occurred while communicating with CaterPro Assistant. Please try again.`
            : "An error occurred while communicating with CaterPro Assistant. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = ROLE_SUGGESTIONS[effectiveRole];
  const placeholder = ROLE_PLACEHOLDERS[effectiveRole];
  const lastMessage = messages[messages.length - 1];
  const waitingForFirstChunk =
    loading && lastMessage?.role === "model" && lastMessage.content.length === 0;
  // The welcome message is derived from the resolved role so it updates
  // automatically when a public-page visitor's session finishes loading.
  const visibleMessages: ChatMessage[] = [
    { role: "model", content: ROLE_GREETINGS[effectiveRole] },
    ...messages,
  ];

  return (
    <div
      className={cn(
        "fixed right-4 z-50 flex flex-col items-end sm:right-6",
        isCustomerDashboard
          ? "bottom-20 mb-[env(safe-area-inset-bottom)] lg:bottom-6 lg:mb-0"
          : "bottom-5 sm:bottom-6",
      )}
    >
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-3 flex h-[70dvh] max-h-[520px] w-[calc(100vw-2rem)] max-w-[420px] flex-col overflow-hidden rounded-2xl border border-[#E6E1D6] bg-white shadow-2xl transition-all sm:mb-4">
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between bg-[#0F3B3A] px-4 py-3.5 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E9A23B]/20 text-[#E9A23B]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold">CaterPro Assistant</h3>
                <p className="flex items-center gap-1.5 text-[11px] text-[#FFF3DC]/80">
                  <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400" />
                  <span className="truncate">Online · Powered by Gemini</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="shrink-0 rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Close chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 space-y-3.5 overflow-y-auto bg-[#FBF8F2] p-4">
            {visibleMessages.map((m, idx) => {
              // Hide the empty assistant bubble while waiting for the first streamed chunk.
              if (m.role === "model" && m.content.length === 0) return null;
              return (
              <div
                key={idx}
                className={`flex items-start gap-2.5 ${
                  m.role === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-medium ${
                    m.role === "user"
                      ? "bg-[#0F3B3A] text-white"
                      : "bg-[#E9A23B]/20 text-[#0F3B3A]"
                  }`}
                >
                  {m.role === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                </div>
                <div
                  className={`max-w-[82%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                    m.role === "user"
                      ? "rounded-tr-none bg-[#0F3B3A] text-white"
                      : "rounded-tl-none border border-[#E6E1D6] bg-white text-[#1C2321]"
                  }`}
                >
                  <MarkdownRenderer text={m.content} />
                </div>
              </div>
              );
            })}
            {waitingForFirstChunk && (
              <div className="flex items-start gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E9A23B]/20 text-[#0F3B3A]">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="flex items-center gap-2 rounded-2xl rounded-tl-none border border-[#E6E1D6] bg-white px-4 py-3 text-sm text-[#1C2321]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#0F3B3A]" />
                  <span className="text-xs text-[#1C2321]/70">Assistant is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {messages.length <= 1 && (
            <div className="shrink-0 border-t border-[#E6E1D6] bg-white px-3 py-2">
              <p className="mb-1 px-1 text-[10px] font-medium text-[#1C2321]/60">Suggested questions:</p>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSend(s)}
                    disabled={loading}
                    className="rounded-full border border-[#E6E1D6] bg-[#FBF8F2] px-2.5 py-1 text-left text-[11px] font-medium text-[#0F3B3A] transition-colors hover:bg-[#0F3B3A] hover:text-white disabled:opacity-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Footer */}
          <div className="shrink-0 border-t border-[#E6E1D6] bg-white p-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={placeholder}
                maxLength={1000}
                className="min-w-0 flex-1 rounded-xl border border-[#E6E1D6] bg-[#FBF8F2] px-3.5 py-2.5 text-base text-[#1C2321] placeholder-[#1C2321]/40 focus:border-[#0F3B3A] focus:outline-none focus:ring-1 focus:ring-[#0F3B3A] sm:text-sm"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F3B3A] text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-label="Toggle CaterPro Assistant"
        className="group flex items-center gap-2.5 rounded-full bg-[#0F3B3A] px-4 py-3 text-white shadow-xl transition-all hover:scale-105 hover:bg-[#0F3B3A]/95 focus:outline-none focus:ring-2 focus:ring-[#0F3B3A] focus:ring-offset-2 sm:px-5 sm:py-3.5"
      >
        <div className="relative">
          <MessageSquare className="h-5 w-5 text-[#E9A23B] sm:h-6 sm:w-6" />
          <span className="absolute -right-1 -top-1 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E9A23B] opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-[#E9A23B]" />
          </span>
        </div>
        <span className="text-xs font-semibold tracking-wide sm:text-sm">CaterPro Assistant</span>
      </button>
    </div>
  );
}
