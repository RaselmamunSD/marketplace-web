"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Lock, Phone } from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import { apiRequest, ApiClientError } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiUser } from "@/types/api";

export default function LoginPage() {
  const t = useTranslations("auth");
  const router = useRouter();
  const { setTokens } = useAuthStore();

  const [tab, setTab] = useState<"password" | "otp">("password");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [needsTotp, setNeedsTotp] = useState(false);

  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sandboxOtp, setSandboxOtp] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePasswordLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{
        access_token: string;
        refresh_token: string;
        user: ApiUser;
      }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          identifier,
          password,
          totp_code: totpCode || undefined,
        }),
      });
      setTokens(res.data.access_token, res.data.refresh_token, res.data.user);
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof ApiClientError && err.code === "AUTH_2FA_REQUIRED") {
        setNeedsTotp(true);
      }
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOtp() {
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ sent: boolean; sandbox_otp?: string }>("/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({ phone, purpose: "login" }),
      });
      setOtpSent(true);
      setSandboxOtp(res.data.sandbox_otp ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{
        access_token: string;
        refresh_token: string;
        user: ApiUser;
      }>("/auth/otp/verify", {
        method: "POST",
        body: JSON.stringify({ phone, code: otpCode, purpose: "login" }),
      });
      setTokens(res.data.access_token, res.data.refresh_token, res.data.user);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid OTP code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="surface-card rounded-2xl p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold">{t("loginTitle")}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t("loginSubtitle")}</p>

        <div className="mt-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-semibold dark:bg-slate-800">
          <button
            type="button"
            onClick={() => {
              setTab("password");
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
              tab === "password" ? "bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white" : "text-slate-500"
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            {t("passwordTab")}
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("otp");
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
              tab === "otp" ? "bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white" : "text-slate-500"
            }`}
          >
            <Phone className="h-3.5 w-3.5" />
            {t("otpTab")}
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {tab === "password" ? (
          <form onSubmit={handlePasswordLogin} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">{t("identifier")}</label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={t("identifierPlaceholder")}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">{t("password")}</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            {needsTotp && (
              <div>
                <label className="mb-1 block text-xs font-semibold">{t("totp")}</label>
                <input
                  type="text"
                  maxLength={6}
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  className="w-full rounded-xl border border-emerald-400 bg-emerald-50 px-3.5 py-2.5 text-sm outline-none dark:bg-slate-900"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full rounded-xl py-2.5 text-sm font-semibold"
            >
              {loading ? "..." : t("loginBtn")}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">{t("phone")}</label>
              <div className="flex gap-2">
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={loading || !phone}
                  className="shrink-0 rounded-xl border border-emerald-600 px-3.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 dark:text-emerald-400 dark:hover:bg-emerald-950/50"
                >
                  {t("sendOtp")}
                </button>
              </div>
            </div>

            {sandboxOtp && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                {t("sandboxOtpHint")} <strong className="font-mono">{sandboxOtp}</strong>
              </div>
            )}

            {otpSent && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold">{t("otpCode")}</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm tracking-widest outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full rounded-xl py-2.5 text-sm font-semibold"
                >
                  {loading ? "..." : t("verifyOtp")}
                </button>
              </>
            )}
          </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-500">
          {t("noAccount")}{" "}
          <Link href="/register" className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
            {t("registerBtn")}
          </Link>
        </p>
      </div>
    </div>
  );
}
