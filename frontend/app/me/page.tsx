"use client";

import { useEffect, useState } from "react";
import { apiFetchClient } from "@/lib/apiClient";

export default function MePage() {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetchClient("v1/me");
        if (!res.ok) {
          const text = await res.text().catch(() => "");
          throw new Error(`HTTP ${res.status}: ${text}`);
        }
        setData(await res.json());
      } catch (e: any) {
        setErr(e?.message ?? String(e));
      }
    })();
  }, []);

  return (
    <main style={{ padding: 24 }}>
      <h1>/me</h1>
      {err && <pre style={{ color: "crimson" }}>{err}</pre>}
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </main>
  );
}
