import { apiFetch } from "@/lib/api";

export default async function Home() {
  const data = await apiFetch("v1/health");

  return (
    <main style={{ padding: 24 }}>
      <h1>Health</h1>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </main>
  );
}
