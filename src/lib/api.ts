import type { ApiResponse } from "@/types/api";
import { useAuthStore } from "@/store/useAuthStore";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1";

export class ApiClientError extends Error {
  code: string;
  status: number;
  details: { field: string; issue: string }[];

  constructor(
    code: string,
    message: string,
    status: number,
    details: { field: string; issue: string }[] = []
  ) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

let refreshPromise: Promise<string | null> | null = null;

async function tryRefreshAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const { refreshToken, setTokens, clearAuth } = useAuthStore.getState();
  if (!refreshToken) return null;
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
        if (!res.ok) {
          clearAuth();
          return null;
        }
        const json = (await res.json()) as ApiResponse<{
          access_token: string;
          refresh_token: string;
          user: ReturnType<typeof useAuthStore.getState>["user"];
        }>;
        setTokens(json.data.access_token, json.data.refresh_token, json.data.user);
        return json.data.access_token;
      } catch {
        clearAuth();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { auth?: boolean; skipRetry?: boolean } = {}
): Promise<ApiResponse<T>> {
  const { auth = false, skipRetry = false, headers: rawHeaders, ...rest } = options;
  const headers = new Headers(rawHeaders);

  if (!(rest.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (auth && typeof window !== "undefined") {
    const token = useAuthStore.getState().accessToken;
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
    cache: "no-store",
  });

  if (res.status === 401 && auth && !skipRetry && typeof window !== "undefined") {
    const refreshed = await tryRefreshAccessToken();
    if (refreshed) {
      headers.set("Authorization", `Bearer ${refreshed}`);
      return apiRequest<T>(path, { ...options, headers, skipRetry: true });
    }
  }

  const text = await res.text();
  const payload = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const err = payload?.error;
    throw new ApiClientError(
      err?.code || `HTTP_${res.status}`,
      err?.message || "Request failed",
      res.status,
      err?.details || []
    );
  }
  return payload as ApiResponse<T>;
}

/** Server-component helper using public endpoints without browser auth state. */
export async function serverFetch<T>(path: string, revalidate = 30): Promise<ApiResponse<T> | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      next: { revalidate },
    });
    if (!res.ok) return null;
    return (await res.json()) as ApiResponse<T>;
  } catch {
    return null;
  }
}
