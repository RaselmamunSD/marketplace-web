"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  BellRing,
  CheckCheck,
  Send,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { apiRequest } from "@/lib/api";
import { isFirebaseMessagingConfigured, requestWebFcmToken } from "@/lib/firebase";
import { useAuthStore } from "@/store/useAuthStore";
import type { NotificationItem } from "@/components/notifications/NotificationBell";

interface NotificationPrefs {
  in_app: boolean;
  push: boolean;
  email: boolean;
  sms: boolean;
  price_drop_alerts: boolean;
  chat_alerts: boolean;
}

export default function NotificationsPage() {
  const locale = useLocale();
  const isBn = locale === "bn";
  const qc = useQueryClient();
  const { user, hydrated } = useAuthStore();

  const [unreadOnly, setUnreadOnly] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const listQuery = useQuery({
    queryKey: ["notifications-page", unreadOnly],
    enabled: Boolean(user),
    queryFn: () =>
      apiRequest<NotificationItem[]>(
        `/notifications?limit=30${unreadOnly ? "&unread_only=true" : ""}`,
        { auth: true }
      ),
  });

  const prefsQuery = useQuery({
    queryKey: ["notification-prefs"],
    enabled: Boolean(user),
    queryFn: () => apiRequest<NotificationPrefs>("/notifications/preferences", { auth: true }),
  });

  const devicesQuery = useQuery({
    queryKey: ["notification-devices"],
    enabled: Boolean(user),
    queryFn: () =>
      apiRequest<{ id: string; platform: string; device_name?: string | null; token_preview: string }[]>(
        "/notifications/devices",
        { auth: true }
      ),
  });

  if (hydrated && !user) {
    return (
      <div className="mx-auto flex min-h-[68vh] max-w-md items-center justify-center px-4 py-14">
        <div className="surface-card flex w-full flex-col items-center justify-center rounded-3xl p-8 text-center shadow-[0_12px_40px_rgba(15,23,42,0.06)] sm:min-h-[420px] sm:p-10">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
            <Bell className="h-10 w-10" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {isBn ? "নোটিফিকেশন" : "Notifications"}
          </h1>
          <p className="mt-3 text-sm text-slate-500">
            {isBn
              ? "মেসেজ, অফার ও বিজ্ঞাপনের আপডেট পেতে লগইন করুন।"
              : "Log in to view messages, offers, and listing updates."}
          </p>
          <div className="mt-8 flex w-full flex-wrap gap-3">
            <Link href="/login" className="btn-primary flex-1 rounded-xl px-5 py-3 text-sm font-semibold">
              {isBn ? "লগইন করুন" : "Log in"}
            </Link>
            <Link
              href="/register"
              className="flex-1 rounded-xl border border-emerald-500 px-5 py-3 text-sm font-semibold text-emerald-600"
            >
              {isBn ? "নতুন অ্যাকাউন্ট" : "Create Account"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  function flash(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  }

  async function markRead(id: string) {
    await apiRequest(`/notifications/${id}/read`, { method: "POST", auth: true });
    qc.invalidateQueries({ queryKey: ["notifications-page"] });
    qc.invalidateQueries({ queryKey: ["notif-unread-count"] });
  }

  async function markAllRead() {
    await apiRequest("/notifications/read-all", { method: "POST", auth: true });
    qc.invalidateQueries({ queryKey: ["notifications-page"] });
    qc.invalidateQueries({ queryKey: ["notif-unread-count"] });
    flash(isBn ? "সব নোটিফিকেশন পড়া হিসেবে চিহ্নিত হয়েছে।" : "All notifications marked as read.");
  }

  async function removeOne(id: string) {
    await apiRequest(`/notifications/${id}`, { method: "DELETE", auth: true });
    qc.invalidateQueries({ queryKey: ["notifications-page"] });
    qc.invalidateQueries({ queryKey: ["notif-unread-count"] });
  }

  async function togglePref(key: keyof NotificationPrefs, value: boolean) {
    await apiRequest("/notifications/preferences", {
      method: "PATCH",
      auth: true,
      body: JSON.stringify({ [key]: value }),
    });
    qc.invalidateQueries({ queryKey: ["notification-prefs"] });
  }

  async function enablePush() {
    setBusy(true);
    try {
      if (!isFirebaseMessagingConfigured()) {
        flash(
          isBn
            ? "Firebase Cloud Messaging (VAPID Key) সেট করা হয়নি (.env.local দেখুন)।"
            : "Firebase Messaging VAPID key is not configured yet."
        );
        return;
      }
      const token = await requestWebFcmToken();
      if (!token) {
        flash(isBn ? "ব্রাউজার নোটিফিকেশন পারমিশন পাওয়া যায়নি।" : "Notification permission denied.");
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
      qc.invalidateQueries({ queryKey: ["notification-devices"] });
      flash(isBn ? "Firebase পুশ নোটিফিকেশন চালু হয়েছে!" : "Firebase push notifications enabled!");
    } catch {
      flash(isBn ? "পুশ চালু করতে সমস্যা হয়েছে।" : "Failed to enable push notifications.");
    } finally {
      setBusy(false);
    }
  }

  async function sendTest() {
    setBusy(true);
    try {
      await apiRequest("/notifications/test", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          title: isBn ? "AponBazar টেস্ট নোটিফিকেশন" : "AponBazar Test Notification",
          body: isBn
            ? "আপনার নোটিফিকেশন ও FCM সিস্টেম সঠিকভাবে কাজ করছে।"
            : "Your notification & FCM pipeline is working!",
        }),
      });
      qc.invalidateQueries({ queryKey: ["notifications-page"] });
      qc.invalidateQueries({ queryKey: ["notif-unread-count"] });
      flash(isBn ? "টেস্ট নোটিফিকেশন পাঠানো হয়েছে।" : "Test notification sent.");
    } finally {
      setBusy(false);
    }
  }

  const items = listQuery.data?.data ?? [];
  const prefs = prefsQuery.data?.data;
  const devices = devicesQuery.data?.data ?? [];

  const prefRows: { key: keyof NotificationPrefs; label: string }[] = [
    { key: "in_app", label: isBn ? "ইন-অ্যাপ নোটিফিকেশন" : "In-app alerts" },
    { key: "push", label: isBn ? "Firebase পুশ নোটিফিকেশন" : "Firebase push alerts" },
    { key: "chat_alerts", label: isBn ? "চ্যাট ও অফার অ্যালার্ট" : "Chat & offer alerts" },
    { key: "price_drop_alerts", label: isBn ? "দাম কমার অ্যালার্ট" : "Price drop alerts" },
    { key: "email", label: isBn ? "ইমেইল নোটিফিকেশন" : "Email alerts" },
    { key: "sms", label: isBn ? "SMS নোটিফিকেশন" : "SMS alerts" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {isBn ? "নোটিফিকেশন সেন্টার" : "Notification Center"}
          </h1>
          <p className="text-sm text-slate-500">
            {isBn
              ? "মেসেজ, অফার, বিজ্ঞাপন অনুমোদন এবং Firebase Cloud Messaging পুশ সেটিংস।"
              : "Messages, offers, listing approvals, and Firebase Cloud Messaging push settings."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={enablePush}
            disabled={busy}
            className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <BellRing className="h-4 w-4" />
            {isBn ? "FCM পুশ চালু করুন" : "Enable FCM Push"}
          </button>
          <button
            type="button"
            onClick={sendTest}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500 px-3.5 py-2 text-xs font-semibold text-emerald-600 hover:bg-emerald-50"
          >
            <Send className="h-3.5 w-3.5" />
            {isBn ? "টেস্ট পাঠান" : "Send Test"}
          </button>
        </div>
      </div>

      {notice && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="surface-card overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setUnreadOnly(false)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    !unreadOnly
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {isBn ? "সব" : "All"}
                </button>
                <button
                  type="button"
                  onClick={() => setUnreadOnly(true)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    unreadOnly
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {isBn ? "অপঠিত" : "Unread"}
                </button>
              </div>
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                {isBn ? "সব পড়া হয়েছে" : "Mark all read"}
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {listQuery.isLoading ? (
                <div className="p-8 text-center text-sm text-slate-400">
                  {isBn ? "লোড হচ্ছে..." : "Loading..."}
                </div>
              ) : items.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  {isBn ? "কোনো নোটিফিকেশন নেই।" : "No notifications found."}
                </div>
              ) : (
                items.map((n) => (
                  <div
                    key={n.id}
                    className={`flex items-start gap-3 px-5 py-4 ${
                      n.is_read ? "" : "bg-emerald-50/40 dark:bg-emerald-950/20"
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                        n.is_read ? "bg-slate-300 dark:bg-slate-600" : "bg-emerald-500"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {n.title}
                        </h3>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800">
                          {n.event_type}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{n.body}</p>
                      <div className="mt-2 flex items-center gap-4 text-xs">
                        {n.link_url && (
                          <Link href={n.link_url} className="font-semibold text-emerald-600 hover:underline">
                            {isBn ? "বিস্তারিত দেখুন" : "Open"}
                          </Link>
                        )}
                        {!n.is_read && (
                          <button
                            type="button"
                            onClick={() => markRead(n.id)}
                            className="font-medium text-slate-500 hover:text-emerald-600"
                          >
                            {isBn ? "পড়া হয়েছে" : "Mark read"}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeOne(n.id)}
                          className="ml-auto text-slate-400 hover:text-red-500"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="surface-card rounded-2xl p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <SlidersHorizontal className="h-4 w-4 text-emerald-500" />
              {isBn ? "নোটিফিকেশন পছন্দ" : "Preferences"}
            </h2>
            <div className="space-y-3">
              {prefRows.map((row) => (
                <label
                  key={row.key}
                  className="flex cursor-pointer items-center justify-between gap-3 text-sm"
                >
                  <span className="text-slate-700 dark:text-slate-300">{row.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(prefs?.[row.key])}
                    onChange={(e) => togglePref(row.key, e.target.checked)}
                    className="h-4 w-4 accent-emerald-500"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-5">
            <h2 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
              {isBn ? "নিবন্ধিত FCM ডিভাইস" : "Registered FCM Devices"} ({devices.length})
            </h2>
            {devices.length === 0 ? (
              <p className="text-xs text-slate-500">
                {isBn
                  ? "এখনও কোনো ব্রাউজার বা মোবাইল ডিভাইস যুক্ত হয়নি।"
                  : "No browser or mobile devices registered yet."}
              </p>
            ) : (
              <ul className="space-y-2 text-xs">
                {devices.map((d) => (
                  <li
                    key={d.id}
                    className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="font-semibold uppercase text-emerald-600">{d.platform}</div>
                    <div className="truncate text-slate-500">{d.device_name || d.token_preview}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
