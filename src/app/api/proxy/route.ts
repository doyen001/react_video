import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Minimal download proxy for same-origin fetches. Tighten with an allow-list in production.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const url = request.nextUrl.searchParams.get("url");
  if (!url) {
    return NextResponse.json({ error: "URL parameter is required" }, { status: 400 });
  }
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
    }
    const upstream = await fetch(url, { redirect: "follow" });
    if (!upstream.ok) {
      return NextResponse.json({ error: "Upstream request failed" }, { status: 502 });
    }
    const headers = new Headers();
    const ct =
      upstream.headers.get("content-type") ?? "application/octet-stream";
    headers.set("Content-Type", ct);
    const cl = upstream.headers.get("content-length");
    if (cl) headers.set("Content-Length", cl);
    return new NextResponse(upstream.body, {
      status: upstream.status,
      headers,
    });
  } catch (e) {
    console.error("Proxy error:", e);
    return NextResponse.json({ error: "Failed to proxy resource" }, { status: 502 });
  }
}
