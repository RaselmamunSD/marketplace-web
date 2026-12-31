"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Phone, ShieldCheck } from "lucide-react";
import { useRouter } from "@/i18n/routing";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiUser } from "@/types/api";

export default function VerifyPhonePage() {
  const locale = useLocale();
  const isBn = locale === "bn";
  const t = useTranslations("auth");
  const router = useRouter();
  const { user, hydrated, setUser } = useAuthStore();

  const [phone, setPhone] = useState(user?.phone || "");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sandboxOtp, setSandboxOtp] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace("/login");
    } else if (user.phone_verified) {
      router.replace("/dashboard");
    }
  }, [hydrated, user, router]);

  async function handleSendOtp() {
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ sent: boolean; sandbox_otp?: string }>("/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({ phone: phone.trim(), purpose: "verify_phone" }),
      });
      setOtpSent(true);
      setSandboxOtp(res.data.sandbox_otp ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ user: ApiUser }>("/auth/phone/verify", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ phone: phone.trim(), code: otpCode.trim() }),
      });
      setUser(res.data.user);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  }

  if (!hydrated || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500">
        ...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="surface-card rounded-2xl p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
          <Phone className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-bold">
          {isBn ? "ফোন নম্বর ভেরিফাই করুন" : "Verify Your Phone Number"}
        </h1>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          {isBn
            ? `স্বাগতম ${user.full_name || ""}! অ্যাকাউন্টটি সক্রিয় করতে আপনার মোবাইল নম্বর দিয়ে OTP যাচাই করুন।`
            : `Welcome ${user.full_name || ""}! Please verify your Bangladesh mobile number with an OTP to finish setup.`}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleVerify} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">{t("phone")} *</label>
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
                disabled={loading || !phone.trim()}
                className="shrink-0 rounded-xl border border-emerald-600 px-3.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 dark:text-emerald-400 dark:hover:bg-emerald-950/50"
              >
                {otpSent ? (isBn ? "আবার পাঠান" : "Resend") : t("sendOtp")}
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
                  minLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.35em] outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <button
                type="submit"
                disabled={loading || otpCode.length !== 6}
                className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" />
                {loading
                  ? "..."
                  : isBn
                    ? "ফোন ভেরিফাই করুন"
                    : "Verify Phone"}
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
