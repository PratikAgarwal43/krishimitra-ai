const rawEnvUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");

function resolveApiBase(): string {
  if (!rawEnvUrl) {
    return "http://localhost:8000";
  }
  // Guard against accidentally pointing VITE_API_URL at the Vercel frontend origin itself
  if (typeof window !== "undefined" && rawEnvUrl === window.location.origin) {
    return "http://localhost:8000";
  }
  return rawEnvUrl;
}

export const API_BASE_URL = resolveApiBase();

export function getAuthToken(): string | null {
  return localStorage.getItem("km_token");
}

export function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem("km_token", token);
  } else {
    localStorage.removeItem("km_token");
  }
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.detail) {
        detail = typeof errBody.detail === "string" ? errBody.detail : JSON.stringify(errBody.detail);
      }
    } catch {
      // ignore json parse error
    }
    throw new Error(detail);
  }

  return res.json();
}
