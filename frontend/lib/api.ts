export type ApiFetchOptions = Omit<RequestInit, "headers"> & {
  headers?: Record<string, string>;
};

/**
 * Llama a Django a través del proxy de Next (/api/...).
 * - Acepta paths tipo "/v1/health" o "v1/health"
 * - Por defecto no cachea (útil en dev)
 *
 * Nota: en Server Components (Node) fetch necesita URL absoluta.
 */
function toAbsoluteUrl(relativeUrl: string) {
  // En el browser, una URL relativa funciona bien
  if (typeof window !== "undefined") return relativeUrl;

  const base = process.env.NEXT_PUBLIC_APP_URL;
  if (!base) {
    throw new Error(
      "Falta NEXT_PUBLIC_APP_URL en .env.local (ej: NEXT_PUBLIC_APP_URL=http://127.0.0.1:3000)"
    );
  }
  return new URL(relativeUrl, base).toString();
}

export async function apiFetch(path: string, options: ApiFetchOptions = {}) {
  const clean = path.startsWith("/") ? path.slice(1) : path;
  const relative = `/api/${clean}`;
  const url = toAbsoluteUrl(relative);

  const res = await fetch(url, {
    cache: "no-store",
    ...options,
    headers: {
      ...(options.headers ?? {}),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${res.status} ${res.statusText}: ${text}`);
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return null;

  return res.json();
}
