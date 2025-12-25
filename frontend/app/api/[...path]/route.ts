import { NextRequest, NextResponse } from "next/server";

const DJANGO_BASE = process.env.DJANGO_BASE_URL ?? "http://127.0.0.1:8000";

async function proxy(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;

  // /api/v1/... -> Django /api/v1/...
  const incomingUrl = new URL(req.url);
  const target = new URL(DJANGO_BASE);
  target.pathname = `/api/${path.join("/")}/`; // fuerza slash final para Django/DRF
  target.search = incomingUrl.search;

  const headers = new Headers(req.headers);
  headers.delete("host");

  const body =
    req.method === "GET" || req.method === "HEAD" ? undefined : await req.arrayBuffer();

  const upstream = await fetch(target, {
    method: req.method,
    headers,
    body,
    redirect: "manual",
  });

  const resHeaders = new Headers(upstream.headers);
  return new NextResponse(upstream.body, { status: upstream.status, headers: resHeaders });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
