import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();

  const upstream = await fetch(`${process.env.BACKEND_URL}/api/v1/auth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await upstream.json().catch(() => ({}));

  if (!upstream.ok) {
    return NextResponse.json(data, { status: upstream.status });
  }

  const res = NextResponse.json({ ok: true }, { status: 200 });

  // cookies httpOnly
  res.cookies.set("access_token", data.access, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // opcional: maxAge (en segundos) acorde a tu access lifetime
  });

  res.cookies.set("refresh_token", data.refresh, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // opcional: maxAge acorde a refresh lifetime
  });

  return res;
}
