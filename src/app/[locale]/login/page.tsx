"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Eye, EyeOff } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Link, useRouter } from "@/i18n/routing";
import { apiRequest, ApiClientError } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiUser } from "@/types/api";

export default function LoginPage() {
  const t = useTranslations("auth");
  const router = useRouter();
  const { setTokens } = useAuthStore();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [totpCode, setTotpCode] = useState("");
  const [needsTotp, setNeedsTotp] = useState(false);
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
      if (!res.data.user.phone_verified) {
        router.push("/verify-phone");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      if (err instanceof ApiClientError && err.code === "AUTH_2FA_REQUIRED") {
        setNeedsTotp(true);
      }
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="surface-card rounded-2xl p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold">{t("loginTitle")}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t("loginSubtitle")}</p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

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
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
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

        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          <span>OR</span>
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        <GoogleSignInButton onError={(msg) => setError(msg || null)} />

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
