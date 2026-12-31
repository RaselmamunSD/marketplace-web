"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Ban, CheckCheck, Send, Tag } from "lucide-react";
import { Link } from "@/i18n/routing";
import { API_BASE_URL, apiRequest } from "@/lib/api";
import { formatBDT, resolveMediaUrl } from "@/lib/format";
import { useAuthStore } from "@/store/useAuthStore";

interface Conversation {
  id: string;
  listing_id: string;
  listing_title: string;
  listing_slug: string | null;
  listing_price_bdt: number | null;
  listing_thumb_url: string | null;
  peer: { id: string; full_name: string; online: boolean };
  last_message: string | null;
  unread_count: number;
}

interface OfferObj {
  id: string;
  sender_id: string;
  amount_bdt: number;
  note: string | null;
  status: string;
}

interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  message_type: string;
  body: string;
  offer: OfferObj | null;
  read_at: string | null;
  created_at: string;
}

function getWsUrl(ticket: string): string {
  const explicit = process.env.NEXT_PUBLIC_WS_URL;
  if (explicit) return `${explicit}?ticket=${encodeURIComponent(ticket)}`;
  const wsBase = API_BASE_URL.replace(/^http/, "ws").replace(/\/api\/v1\/?$/, "");
  return `${wsBase}/ws/v1/chat?ticket=${encodeURIComponent(ticket)}`;
}

export function MessagesClient() {
  const locale = useLocale();
  const t = useTranslations("chat");
  const sp = useSearchParams();
  const { user, hydrated } = useAuthStore();

  const [convs, setConvs] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(sp.get("c"));
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");
  const [peerTyping, setPeerTyping] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  async function refreshConvs() {
    if (!user) return;
    const res = await apiRequest<Conversation[]>("/conversations", { auth: true });
    setConvs(res.data);
  }

  useEffect(() => {
    if (user) refreshConvs();
  }, [user]);

  useEffect(() => {
    if (!activeId || !user) return;
    apiRequest<ChatMessage[]>(`/conversations/${activeId}/messages`, { auth: true }).then((r) => {
      setMessages(r.data);
      apiRequest(`/conversations/${activeId}/read`, { method: "POST", auth: true }).catch(() => null);
      refreshConvs();
    });
  }, [activeId, user]);

  // Connect real-time WebSocket using single-use ticket
  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function connect() {
      try {
        const res = await apiRequest<{ ticket: string }>("/chat/ws-ticket", {
          method: "POST",
          auth: true,
        });
        if (cancelled) return;
        const ws = new WebSocket(getWsUrl(res.data.ticket));
        wsRef.current = ws;

        ws.onopen = () => setWsConnected(true);
        ws.onclose = () => {
          setWsConnected(false);
          if (!cancelled) setTimeout(connect, 3500);
        };
        ws.onmessage = (ev) => {
          const event = JSON.parse(ev.data);
          if (event.type === "message.new") {
            const incoming = event.data as ChatMessage;
            setMessages((prev) =>
              prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
            );
            refreshConvs();
          } else if (event.type === "typing.update") {
            if (event.data.conversation_id === activeId && event.data.user_id !== user?.id) {
              setPeerTyping(Boolean(event.data.typing));
            }
          } else if (event.type === "message.read") {
            setMessages((prev) =>
              prev.map((m) =>
                m.sender_id === user?.id && !m.read_at
                  ? { ...m, read_at: event.data.read_at }
                  : m
              )
            );
          } else if (event.type === "offer.updated") {
            const updated = event.data as OfferObj;
            setMessages((prev) =>
              prev.map((m) => (m.offer?.id === updated.id ? { ...m, offer: updated } : m))
            );
          } else if (event.type === "error") {
            setNotice(event.error?.message || "Message error");
          }
        };
      } catch {
        setWsConnected(false);
      }
    }

    connect();
    return () => {
      cancelled = true;
      wsRef.current?.close();
    };
  }, [user, activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  if (hydrated && !user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="surface-card rounded-2xl p-8">
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <Link href="/login" className="btn-primary mt-4 inline-flex rounded-xl px-6 py-2.5 text-sm font-semibold">
            {locale === "bn" ? "লগইন করুন" : "Log in"}
          </Link>
        </div>
      </div>
    );
  }

  const activeConv = convs.find((c) => c.id === activeId) || null;

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!activeId || !input.trim()) return;
    const body = input.trim();
    const clientMsgId = crypto.randomUUID();
    setInput("");
    setNotice(null);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: "message.send",
          conversation_id: activeId,
          body,
          client_msg_id: clientMsgId,
        })
      );
      wsRef.current.send(JSON.stringify({ type: "typing.stop", conversation_id: activeId }));
    } else {
      try {
        const res = await apiRequest<ChatMessage>(`/conversations/${activeId}/messages`, {
          method: "POST",
          auth: true,
          body: JSON.stringify({ body, client_msg_id: clientMsgId }),
        });
        setMessages((prev) => [...prev, res.data]);
        refreshConvs();
      } catch (err) {
        setNotice(err instanceof Error ? err.message : "Failed to send message.");
      }
    }
  }

  async function submitOffer(e: FormEvent) {
    e.preventDefault();
    if (!activeId || !offerAmount) return;
    await apiRequest(`/conversations/${activeId}/offers`, {
      method: "POST",
      auth: true,
      body: JSON.stringify({ amount_bdt: Number(offerAmount) }),
    });
    setOfferAmount("");
    setOfferOpen(false);
    refreshConvs();
  }

  async function respondOffer(offerId: string, action: "accept" | "reject") {
    await apiRequest(`/offers/${offerId}/respond`, {
      method: "POST",
      auth: true,
      body: JSON.stringify({ action }),
    });
    const res = await apiRequest<ChatMessage[]>(`/conversations/${activeId}/messages`, { auth: true });
    setMessages(res.data);
  }

  async function handleBlock() {
    if (!activeId) return;
    await apiRequest(`/conversations/${activeId}/block`, { method: "POST", auth: true });
    setNotice(t("blockedNotice"));
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
          wsConnected ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
        }`}>
          <span className={`h-2 w-2 rounded-full ${wsConnected ? "bg-emerald-500" : "bg-amber-500"}`} />
          {wsConnected ? t("liveConnected") : t("reconnecting")}
        </span>
      </div>

      {notice && (
        <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          {notice}
        </div>
      )}

      <div className="surface-card grid h-[70vh] overflow-hidden rounded-2xl md:grid-cols-[320px_1fr]">
        {/* Sidebar */}
        <aside className="overflow-y-auto border-r border-slate-200 dark:border-slate-800">
          {convs.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">{t("noConversations")}</div>
          ) : (
            convs.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveId(c.id)}
                className={`flex w-full items-center gap-3 border-b border-slate-100 p-3.5 text-left transition hover:bg-slate-50 dark:border-slate-800/60 dark:hover:bg-slate-900 ${
                  c.id === activeId ? "bg-emerald-50/70 dark:bg-emerald-950/30" : ""
                }`}
              >
                <img
                  src={resolveMediaUrl(c.listing_thumb_url || undefined) || undefined}
                  alt=""
                  className="h-11 w-11 shrink-0 rounded-lg bg-slate-100 object-cover dark:bg-slate-800"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{c.peer.full_name}</span>
                    {c.unread_count > 0 && (
                      <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {c.unread_count}
                      </span>
                    )}
                  </div>
                  <div className="truncate text-xs text-slate-500">{c.listing_title}</div>
                  {c.last_message && (
                    <div className="truncate text-xs text-slate-400">{c.last_message}</div>
                  )}
                </div>
              </button>
            ))
          )}
        </aside>

        {/* Active Thread */}
        <section className="flex min-h-0 flex-col">
          {!activeConv ? (
            <div className="flex flex-1 items-center justify-center p-6 text-sm text-slate-500">
              {t("selectConversation")}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                <div>
                  <div className="font-bold">{activeConv.peer.full_name}</div>
                  <div className="text-xs text-slate-500">
                    {activeConv.listing_title} •{" "}
                    {peerTyping ? (
                      <span className="text-emerald-600">{t("typing")}</span>
                    ) : activeConv.peer.online ? (
                      t("online")
                    ) : (
                      t("offline")
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOfferOpen((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-800 dark:text-emerald-300"
                  >
                    <Tag className="h-3.5 w-3.5" /> {t("makeOffer")}
                  </button>
                  <button
                    type="button"
                    onClick={handleBlock}
                    title={t("block")}
                    className="rounded-lg border border-red-200 p-1.5 text-red-600 dark:border-red-900"
                  >
                    <Ban className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {offerOpen && (
                <form onSubmit={submitOffer} className="flex gap-2 border-b border-slate-200 bg-emerald-50/60 p-3 dark:border-slate-800 dark:bg-emerald-950/20">
                  <input
                    type="number"
                    min={1}
                    required
                    value={offerAmount}
                    onChange={(e) => setOfferAmount(e.target.value)}
                    placeholder={t("offerAmount")}
                    className="flex-1 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-sm dark:border-emerald-800 dark:bg-slate-900"
                  />
                  <button type="submit" className="btn-primary rounded-lg px-4 py-1.5 text-xs font-semibold">
                    {t("send")}
                  </button>
                </form>
              )}

              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((m) => {
                  const mine = m.sender_id === user?.id;
                  return (
                    <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                          mine
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100"
                        }`}
                      >
                        {m.offer ? (
                          <div className="space-y-1.5">
                            <div className="text-xs font-bold uppercase opacity-80">Offer ({m.offer.status})</div>
                            <div className="text-base font-bold">{formatBDT(m.offer.amount_bdt, locale)}</div>
                            {m.offer.status === "pending" && m.offer.sender_id !== user?.id && (
                              <div className="flex gap-2 pt-1">
                                <button
                                  onClick={() => respondOffer(m.offer!.id, "accept")}
                                  className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                                >
                                  {t("accept")}
                                </button>
                                <button
                                  onClick={() => respondOffer(m.offer!.id, "reject")}
                                  className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white"
                                >
                                  {t("reject")}
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div>{m.body}</div>
                        )}
                        {mine && m.read_at && (
                          <div className="mt-1 flex justify-end opacity-80">
                            <CheckCheck className="h-3.5 w-3.5" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleSend} className="flex gap-2 border-t border-slate-200 p-3 dark:border-slate-800">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    if (wsRef.current?.readyState === WebSocket.OPEN) {
                      wsRef.current.send(
                        JSON.stringify({ type: e.target.value ? "typing.start" : "typing.stop", conversation_id: activeId })
                      );
                    }
                  }}
                  placeholder={t("typePlaceholder")}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                />
                <button type="submit" className="btn-primary inline-flex items-center gap-1 rounded-xl px-4 text-sm font-semibold">
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
