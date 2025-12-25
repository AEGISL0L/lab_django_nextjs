import { getAccessToken, getRefreshToken, setTokens, clearTokens } from "@/lib/auth";

async function refreshAccessToken() {
  const refresh = getRefreshToken();
  if (!refresh) return null;

  const res = await fetch("/api/v1/auth/token/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });

  if (!res.ok) return null;

  const data = (await res.json()) as { access: string };
  // SimpleJWT refresh devuelve solo access
  setTokens({ access: data.access, refresh });
  return data.access;
}

export async function apiFetchClient(path: string, init: RequestInit = {}) {
  const clean = path.startsWith("/") ? path.slice(1) : path;
  const url = `/api/${clean}`;

  async function doFetch(access?: string | null) {
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");

    if (access) headers.set("Authorization", `Bearer ${access}`);

    if (!headers.has("Content-Type") && init.body && !(init.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }

    return fetch(url, { ...init, headers });
  }

  // 1) intento normal
  const res1 = await doFetch(getAccessToken());
  if (res1.status !== 401) return res1;

  // 2) si 401, intento refresh
  const newAccess = await refreshAccessToken();
  if (!newAccess) {
    clearTokens();
    return res1; // deja que el caller maneje el 401 (redirigir a /login)
  }

  // 3) reintento con access nuevo
  return doFetch(newAccess);
}
