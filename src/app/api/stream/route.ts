import { isUrlSafeForFetch } from "@/utils/url-allowed";
import { isHostnameAllowedForStreaming } from "@/utils/stream-origin-allowed";
import {
  clampRangeHeaderForUpstream,
  getStreamMaxChunkBytes,
} from "@/utils/stream-range-clamp";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PASSTHROUGH_HEADERS = [
  "content-type",
  "content-length",
  "content-range",
  "accept-ranges",
  "etag",
  "last-modified",
] as const;

function buildUpstreamHeaders(
  request: NextRequest,
  method: "GET" | "HEAD",
): Headers {
  const h = new Headers();
  if (method === "GET") {
    const range = request.headers.get("range");
    const clamped = clampRangeHeaderForUpstream(range, getStreamMaxChunkBytes());
    if (clamped) h.set("Range", clamped);
    const ifRange = request.headers.get("if-range");
    if (ifRange) h.set("If-Range", ifRange);
  }
  return h;
}

function applyPassthroughHeaders(from: Headers, to: NextResponse): void {
  for (const name of PASSTHROUGH_HEADERS) {
    const v = from.get(name);
    if (v) to.headers.set(name, v);
  }
}

async function proxyMedia(
  request: NextRequest,
  method: "GET" | "HEAD",
): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");
  if (!url) {
    return NextResponse.json({ error: "URL parameter is required" }, { status: 400 });
  }
  if (!isUrlSafeForFetch(url)) {
    return NextResponse.json({ error: "URL not allowed" }, { status: 400 });
  }
  let originHost: string;
  try {
    originHost = new URL(url).hostname;
  } catch {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }
  if (!isHostnameAllowedForStreaming(originHost)) {
    return NextResponse.json(
      { error: "Origin not allowed for streaming" },
      { status: 403 },
    );
  }
  try {
    const upstream = await fetch(url, {
      method,
      headers: buildUpstreamHeaders(request, method),
      redirect: "follow",
    });
    if (method === "HEAD") {
      const res = new NextResponse(null, { status: upstream.status });
      applyPassthroughHeaders(upstream.headers, res);
      res.headers.set("Cache-Control", "public, max-age=300, s-maxage=300");
      return res;
    }
    const res = new NextResponse(upstream.body, { status: upstream.status });
    applyPassthroughHeaders(upstream.headers, res);
    res.headers.set("Cache-Control", "public, max-age=300, s-maxage=300");
    res.headers.set("X-Content-Type-Options", "nosniff");
    return res;
  } catch (e) {
    console.error("Stream proxy error:", e);
    return NextResponse.json({ error: "Failed to stream resource" }, { status: 502 });
  }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  return proxyMedia(request, "GET");
}

export async function HEAD(request: NextRequest): Promise<NextResponse> {
  return proxyMedia(request, "HEAD");
}
