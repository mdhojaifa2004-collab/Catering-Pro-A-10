"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles, Loader2, Bot, User } from "lucide-react";
import { sendChatMessage, type ChatMessage } from "@/app/Ai-chat-boot/chat.rout";

export function CaterProAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "model",
      content:
        "Hello! I'm your CaterPro Assistant. Ask me anything about our catering packages, menus, prices per person, guest counts, or booking your next event!",
    },
  ]);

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
    const text = textToSend || input;
    if (!text.trim() || loading) return;

    const userMessage = text.trim();
    if (!textToSend) setInput("");

    const updatedMessages: ChatMessage[] = [...messages, { role: "user", content: userMessage }];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      const res = await sendChatMessage(userMessage);
      if (res && res.message) {
        setMessages([...updatedMessages, { role: "model", content: res.message }]);
      } else {
        setMessages([
          ...updatedMessages,
          {
            role: "model",
            content:
              "I'm sorry, I couldn't reach the AI service right now. Please make sure the backend server is running and try again.",
          },
        ]);
      }
    } catch {
      setMessages([
        ...updatedMessages,
        {
          role: "model",
          content: "An error occurred while communicating with CaterPro Assistant. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "What catering packages do you have?",
    "Tell me about wedding menus & pricing",
    "How do I book an event?",
    "What is the minimum guest count?",
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-4 flex h-[520px] w-[380px] flex-col overflow-hidden rounded-2xl border border-[#E6E1D6] bg-white shadow-2xl transition-all sm:w-[420px]">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#0F3B3A] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E9A23B]/20 text-[#E9A23B]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">CaterPro Assistant</h3>
                <p className="text-[11px] text-[#FFF3DC]/80 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  Online · Powered by Gemini
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white transition-colors"
              aria-label="Close chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto bg-[#FBF8F2] p-4 space-y-3.5">
            {messages.map((m, idx) => (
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
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                    m.role === "user"
                      ? "bg-[#0F3B3A] text-white rounded-tr-none"
                      : "bg-white text-[#1C2321] border border-[#E6E1D6] rounded-tl-none whitespace-pre-wrap"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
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
          {messages.length <= 2 && (
            <div className="border-t border-[#E6E1D6] bg-white px-3 py-2">
              <p className="text-[10px] font-medium text-[#1C2321]/60 mb-1 px-1">Suggested questions:</p>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(s)}
                    className="rounded-full border border-[#E6E1D6] bg-[#FBF8F2] px-2.5 py-1 text-[11px] font-medium text-[#0F3B3A] hover:bg-[#0F3B3A] hover:text-white transition-colors text-left"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Footer */}
          <div className="border-t border-[#E6E1D6] bg-white p-3">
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
                placeholder="Ask about packages, prices, menus..."
                className="flex-1 rounded-xl border border-[#E6E1D6] bg-[#FBF8F2] px-3.5 py-2.5 text-sm text-[#1C2321] placeholder-[#1C2321]/40 focus:border-[#0F3B3A] focus:outline-none focus:ring-1 focus:ring-[#0F3B3A]"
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
        onClick={() => setIsOpen(!isOpen)}
        className="group flex items-center gap-2.5 rounded-full bg-[#0F3B3A] px-5 py-3.5 text-white shadow-xl transition-all hover:scale-105 hover:bg-[#0F3B3A]/95 focus:outline-none focus:ring-2 focus:ring-[#0F3B3A] focus:ring-offset-2"
        aria-label="Toggle CaterPro Assistant"
      >
        <div className="relative">
          <MessageSquare className="h-6 w-6 text-[#E9A23B]" />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E9A23B] opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-[#E9A23B]" />
          </span>
        </div>
        <span className="font-semibold text-sm tracking-wide">CaterPro Assistant</span>
      </button>
    </div>
  );
}
