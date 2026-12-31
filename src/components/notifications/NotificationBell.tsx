"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, BellRing, CheckCheck, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { apiRequest } from "@/lib/api";
import { isFirebaseMessagingConfigured, requestWebFcmToken } from "@/lib/firebase";
import { useAuthStore } from "@/store/useAuthStore";

export interface NotificationItem {
  id: string;
  event_type: string;
  title: string;
  body: string;
  link_url?: string | null;
  is_read: boolean;
  created_at?: string | null;
}

export function NotificationBell() {
  const locale = useLocale();
  const isBn = locale === "bn";
  const qc = useQueryClient();
  const { user } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushMsg, setPushMsg] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const countQuery = useQuery({
    queryKey: ["notif-unread-count"],
    enabled: Boolean(user),
    refetchInterval: 30000,
    queryFn: () => apiRequest<{ unread_count: number; fcm_configured: boolean }>("/notifications/unread-count", { auth: true }),
  });

  const listQuery = useQuery({
    queryKey: ["notif-dropdown"],
    enabled: Boolean(user && open),
    queryFn: () => apiRequest<NotificationItem[]>("/notifications?limit=6", { auth: true }),
  });

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  if (!user) return null;

  const unreadCount = countQuery.data?.data?.unread_count ?? 0;
  const items = listQuery.data?.data ?? [];

  async function markOneRead(id: string) {
    await apiRequest(`/notifications/${id}/read`, { method: "POST", auth: true });
    qc.invalidateQueries({ queryKey: ["notif-unread-count"] });
    qc.invalidateQueries({ queryKey: ["notif-dropdown"] });
    qc.invalidateQueries({ queryKey: ["notifications-page"] });
  }

  async function markAllRead() {
    await apiRequest("/notifications/read-all", { method: "POST", auth: true });
    qc.invalidateQueries({ queryKey: ["notif-unread-count"] });
    qc.invalidateQueries({ queryKey: ["notif-dropdown"] });
    qc.invalidateQueries({ queryKey: ["notifications-page"] });
  }

  async function enablePush() {
    setPushBusy(true);
    setPushMsg(null);
    try {
      if (!isFirebaseMessagingConfigured()) {
        setPushMsg(
          isBn
            ? "Firebase VAPID key সেট করা হয়নি (.env.local দেখুন)।"
            : "Firebase VAPID key not configured."
        );
        return;
      }
      const token = await requestWebFcmToken();
      if (!token) {
        setPushMsg(isBn ? "নোটিফিকেশন পারমিশন দেওয়া হয়নি।" : "Notification permission not granted.");
        return;
      }
      await apiRequest("/notifications/devices", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          fcm_token: token,
          platform: "web",
          device_name: navigator.userAgent.slice(0, 80),
        }),
      });
      setPushMsg(isBn ? "পুশ নোটিফিকেশন চালু হয়েছে!" : "Push notifications enabled!");
    } catch {
      setPushMsg(isBn ? "পুশ চালু করা যায়নি।" : "Could not enable push notifications.");
    } finally {
      setPushBusy(false);
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={isBn ? "নোটিফিকেশন" : "Notifications"}
        className="relative rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="surface-card absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl shadow-xl sm:w-96">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {isBn ? "নোটিফিকেশন" : "Notifications"}
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                {isBn ? "সব পড়া হয়েছে" : "Mark all read"}
              </button>
            )}
          </div>

          <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
            {listQuery.isLoading ? (
              <div className="p-6 text-center text-xs text-slate-400">
                {isBn ? "লোড হচ্ছে..." : "Loading..."}
              </div>
            ) : items.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                {isBn ? "কোনো নোটিফিকেশন নেই।" : "No notifications yet."}
              </div>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    if (!n.is_read) markOneRead(n.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-emerald-50/50 dark:hover:bg-slate-800/70 ${
                    n.is_read ? "opacity-75" : "bg-emerald-50/35 dark:bg-emerald-950/20"
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      n.is_read ? "bg-slate-300 dark:bg-slate-600" : "bg-emerald-500"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {n.title}
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                      {n.body}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={enablePush}
                disabled={pushBusy}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
              >
                <BellRing className="h-3.5 w-3.5" />
                {isBn ? "পুশ চালু করুন" : "Enable Push"}
              </button>
              <Link
                href="/notifications"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-600 hover:underline"
              >
                {isBn ? "সব দেখুন" : "View all"}
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {pushMsg && <p className="mt-1.5 text-[11px] text-slate-500">{pushMsg}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
