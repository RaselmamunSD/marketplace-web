"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiUser } from "@/types/api";

export default function SettingsPage() {
  const t = useTranslations("dashboard");
  const ta = useTranslations("auth");
  const router = useRouter();
  const { user, setUser, clearAuth } = useAuthStore();

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [preferredLang, setPreferredLang] = useState<"bn" | "en">(user?.preferred_lang || "bn");
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await apiRequest<ApiUser>("/users/me", {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ full_name: fullName, bio, preferred_lang: preferredLang }),
      });
      setUser(res.data);
      setNotice(t("profileUpdated"));
    } finally {
      setSaving(false);
    }
  }

  async function handleLogoutAll() {
    await apiRequest("/auth/logout-all", { method: "POST", auth: true });
    clearAuth();
    router.push("/");
  }

  async function handleDeleteAccount() {
    if (!window.confirm(t("deleteAccountWarn"))) return;
    await apiRequest("/users/me", { method: "DELETE", auth: true });
    clearAuth();
    router.push("/");
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-bold">{t("settings")}</h1>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          {notice}
        </div>
      )}

      <form onSubmit={handleSave} className="surface-card space-y-4 rounded-2xl p-6">
        <div>
          <label className="mb-1 block text-xs font-semibold">{ta("fullName")}</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">{t("bio")}</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">{t("preferredLang")}</label>
          <select
            value={preferredLang}
            onChange={(e) => setPreferredLang(e.target.value as "bn" | "en")}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="bn">বাংলা (Bengali)</option>
            <option value="en">English</option>
          </select>
        </div>
        <button type="submit" disabled={saving} className="btn-primary rounded-xl px-5 py-2.5 text-sm font-semibold">
          {saving ? "..." : t("saveChanges")}
        </button>
      </form>

      <div className="surface-card flex flex-wrap gap-3 rounded-2xl p-6">
        <button
          type="button"
          onClick={handleLogoutAll}
          className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          {t("logoutAll")}
        </button>
        <button
          type="button"
          onClick={handleDeleteAccount}
          className="rounded-xl border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/40"
        >
          {t("deleteAccount")}
        </button>
      </div>
    </div>
  );
}
