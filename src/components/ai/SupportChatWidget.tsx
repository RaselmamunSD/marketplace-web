"use client";

import { useState, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { Bot, MessageCircle, Send, X } from "lucide-react";
import { apiRequest } from "@/lib/api";

interface BotMessage {
  role: "user" | "bot";
  text: string;
  citations?: string[];
  escalate?: boolean;
}

export function SupportChatWidget() {
  const locale = useLocale();
  const isBn = locale === "bn";

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<BotMessage[]>([
    {
      role: "bot",
      text: isBn
        ? "আসসালামু আলাইকুম! আমি আপন বাজার AI সহায়ক। বিজ্ঞাপন দেওয়া, নিরাপদ কেনাবেচা, চ্যাট বা প্রাইভেসি বিষয়ে প্রশ্ন করতে পারেন।"
        : "Hello! I'm the AponBazar AI assistant. Ask me about posting ads, safe trading, chat/offers, privacy, or policies.",
    },
  ]);

  const quickPrompts = isBn
    ? ["কিভাবে ফ্রি বিজ্ঞাপন দিব?", "নিরাপদ কেনাবেচার টিপস", "ফোন নম্বর লুকানো যায়?", "চ্যাট ও অফার কিভাবে কাজ করে?"]
    : ["How do I post a free ad?", "Safe trading tips", "Can I hide my phone?", "How do chat & offers work?"];

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: clean }]);
    setLoading(true);
    try {
      const res = await apiRequest<{
        reply: string;
        citations: string[];
        escalate_to_human: boolean;
      }>("/ai/support-chat", {
        method: "POST",
        body: JSON.stringify({ message: clean, lang: isBn ? "bn" : "en" }),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: res.data.reply,
          citations: res.data.citations,
          escalate: res.data.escalate_to_human,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: isBn
            ? "দুঃখিত, এই মুহূর্তে সহায়তায় সংযোগ পাওয়া যায়নি। পরে আবার চেষ্টা করুন।"
            : "Sorry, support assistant is temporarily unreachable. Please try again shortly.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="fixed right-4 bottom-4 z-50">
      {open ? (
        <div className="surface-card flex h-[480px] w-[340px] flex-col overflow-hidden rounded-2xl shadow-2xl sm:w-[370px]">
          <div className="flex items-center justify-between bg-slate-900 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600">
                <Bot className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-bold">{isBn ? "AI সাপোর্ট সহায়ক" : "AI Support Assistant"}</div>
                <div className="text-[10px] text-emerald-300">
                  {isBn ? "বাংলা ও ইংরেজি সহায়তা" : "Bengali & English FAQ Help"}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
              aria-label="Close AI chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3.5 text-xs leading-relaxed">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"
                  }`}
                >
                  <div>{m.text}</div>
                  {m.citations && m.citations.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {m.citations.map((c) => (
                        <span key={c} className="rounded bg-white/70 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800 dark:bg-slate-900 dark:text-emerald-300">
                          {c}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && <div className="text-slate-400">{isBn ? "উত্তর তৈরি হচ্ছে..." : "Thinking..."}</div>}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {quickPrompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => sendMessage(p)}
                    className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={onSubmit} className="flex gap-2 border-t border-slate-200 p-2.5 dark:border-slate-800">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isBn ? "প্রশ্ন লিখুন..." : "Ask a question..."}
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
            />
            <button type="submit" disabled={loading} className="btn-primary rounded-xl px-3 py-2">
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          title={isBn ? "AI সহায়তা" : "AI Assistant"}
          aria-label={isBn ? "AI সহায়তা খুলুন" : "Open AI Assistant"}
          className="group relative flex h-14 w-14 items-center justify-center rounded-full shadow-[0_8px_28px_rgba(21,184,118,0.32)] transition duration-200 hover:scale-105 active:scale-95"
        >
          {/* Soft ambient blurred glow halo */}
          <span
            aria-hidden
            className="ai-orb-ring absolute -inset-1 rounded-full opacity-55 blur-md transition group-hover:opacity-80"
          />
          {/* Crisp rotating color border ring */}
          <span
            aria-hidden
            className="ai-orb-ring absolute inset-0 rounded-full p-[3px]"
          >
            <span className="block h-full w-full rounded-full bg-white dark:bg-slate-900" />
          </span>
          {/* Center Chat icon */}
          <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#15b876] text-white shadow-inner">
            <MessageCircle className="h-5 w-5" />
          </span>
        </button>
      )}
    </div>
  );
}
