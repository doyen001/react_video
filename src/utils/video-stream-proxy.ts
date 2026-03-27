/**
 * Rewrites an absolute http(s) video URL to same-origin `/api/stream` for Range-safe playback.
 * Leaves `blob:`, `data:`, and relative paths unchanged.
 * Not wired into live players by default; kept for experiments (Safari issues persisted when enabled).
 */
export function getVideoProxySrc(url: string): string {
  if (!url) return url;
  const hashIndex = url.indexOf("#");
  const base = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const fragment = hashIndex === -1 ? "" : url.slice(hashIndex + 1);
  if (
    base.startsWith("blob:") ||
    base.startsWith("data:") ||
    base.startsWith("/api/stream")
  ) {
    return url;
  }
  try {
    const parsed = new URL(base);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return url;
    }
    const proxied = `/api/stream?url=${encodeURIComponent(base)}`;
    return fragment ? `${proxied}#${fragment}` : proxied;
  } catch {
    return url;
  }
}
