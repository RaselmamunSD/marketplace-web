"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Link, useRouter } from "@/i18n/routing";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiUser } from "@/types/api";

export default function RegisterPage() {
  const locale = useLocale();
  const isBn = locale === "bn";
  const t = useTranslations("auth");
  const router = useRouter();
  const { setTokens } = useAuthStore();

  const [step, setStep] = useState<"details" | "otp">("details");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [otpCode, setOtpCode] = useState("");
  const [sandboxOtp, setSandboxOtp] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSendOtp(e?: FormEvent) {
    e?.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ sent: boolean; sandbox_otp?: string }>("/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({ phone: phone.trim(), purpose: "verify_phone" }),
      });
      setSandboxOtp(res.data.sandbox_otp ?? null);
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCompleteRegister(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{
        access_token: string;
        refresh_token: string;
        user: ApiUser;
      }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          otp_code: otpCode.trim(),
          preferred_lang: locale === "en" ? "en" : "bn",
        }),
      });
      setTokens(res.data.access_token, res.data.refresh_token, res.data.user);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="surface-card rounded-2xl p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold">{t("registerTitle")}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {step === "details"
            ? isBn
              ? "জিমেইল ও মোবাইল নম্বর দিয়ে অ্যাকাউন্ট খুলুন। ফোনে OTP যাবে।"
              : "Create an account with Gmail and phone number. An OTP will be sent to your phone."
            : isBn
              ? `${phone} নম্বরে পাঠানো ৬ ডিজিটের OTP কোডটি লিখুন।`
              : `Enter the 6-digit OTP sent to ${phone}.`}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {step === "details" ? (
          <form onSubmit={handleSendOtp} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">{t("fullName")} *</label>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {isBn ? "জিমেইল / ইমেইল *" : "Gmail / Email *"}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@gmail.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">{t("phone")} *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">{t("password")} *</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-3.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full rounded-xl py-2.5 text-sm font-semibold"
            >
              {loading
                ? "..."
                : isBn
                  ? "ফোনে OTP পাঠান ও এগিয়ে যান"
                  : "Send Phone OTP & Continue"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleCompleteRegister} className="mt-5 space-y-4">
            {sandboxOtp && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                {t("sandboxOtpHint")} <strong className="font-mono">{sandboxOtp}</strong>
              </div>
            )}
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
                  ? "OTP যাচাই ও অ্যাকাউন্ট তৈরি করুন"
                  : "Verify OTP & Create Account"}
            </button>
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep("details");
                  setError(null);
                }}
                className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {isBn ? "তথ্য পরিবর্তন করুন" : "Edit details"}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSendOtp()}
                className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
              >
                {isBn ? "আবার OTP পাঠান" : "Resend OTP"}
              </button>
            </div>
          </form>
        )}

        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          <span>OR</span>
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        <GoogleSignInButton onError={(msg) => setError(msg || null)} />

        <p className="mt-6 text-center text-sm text-slate-500">
          {t("haveAccount")}{" "}
          <Link href="/login" className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
            {t("loginBtn")}
          </Link>
        </p>
      </div>
    </div>
  );
}
