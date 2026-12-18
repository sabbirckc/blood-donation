"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { Bot, Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const QUICK_PROMPTS = [
  "Who is eligible to donate blood?",
  "How should I prepare before donating?",
  "What happens during the donation process?",
  "Post-donation aftercare tips",
];

export function BloodChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I'm the CrimsonPulse Blood Donation Assistant. Ask me about donor eligibility, preparation, the donation process, or aftercare.\n\nNote: Always consult a qualified healthcare professional for personal medical advice.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const msgCounterRef = useRef(1);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `user-${msgCounterRef.current++}`,
      role: "user",
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const data = await apiFetch<{ reply: string }>("/api/chatbot", {
        method: "POST",
        body: JSON.stringify({ message: trimmed }),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${msgCounterRef.current++}`,
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${msgCounterRef.current++}`,
          role: "assistant",
          content:
            "I couldn't reach the assistant right now. For urgent medical questions, please consult a qualified healthcare professional.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="flex h-[500px] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-rose-700 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-white/15">
                <Bot className="size-4" />
              </span>
              <div>
                <p className="text-sm font-bold leading-tight">
                  Blood Donation AI
                </p>
                <p className="text-[11px] text-rose-100">
                  Eligibility, Prep &amp; Aftercare Guide
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-rose-100 hover:bg-white/15 hover:text-white"
              aria-label="Close AI chatbot"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-rose-700 text-white"
                      : "border border-slate-200 bg-white text-slate-800 shadow-2xs"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-500">
                  <Loader2 className="size-3.5 animate-spin text-rose-700" />
                  Thinking...
                </div>
              </div>
            )}
          </div>

          {/* Quick prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-white px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendQuestion(prompt)}
                disabled={sending}
                className="shrink-0 rounded-full border border-rose-200 bg-rose-50/70 px-2.5 py-1 text-[11px] font-medium text-rose-800 transition hover:bg-rose-100"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about blood donation..."
              className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-rose-600 focus:bg-white"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-rose-700 text-white transition hover:bg-rose-800 disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-900/25 transition hover:bg-rose-800"
          aria-label="Open Blood Donation AI Chatbot"
        >
          <Sparkles className="size-4" />
          <span className="hidden sm:inline">Blood AI Guide</span>
          <MessageCircle className="size-4 sm:hidden" />
        </button>
      )}
    </div>
  );
}
