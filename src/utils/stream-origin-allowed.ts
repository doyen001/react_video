/**
 * Server-side: hostnames allowed as origin for `/api/stream`.
 * Set `STREAM_ALLOWED_HOSTNAMES` to a comma/space-separated list (exact host or suffix via subdomain).
 * When unset, Backblaze B2 S3-style hostnames (`*.backblazeb2.com`) are allowed.
 */
export function isHostnameAllowedForStreaming(hostname: string): boolean {
  const h = hostname.toLowerCase();
  const configured = process.env.STREAM_ALLOWED_HOSTNAMES?.trim();
  if (configured) {
    const parts = configured
      .split(/[\s,;]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    return parts.some((p) => h === p || h.endsWith(`.${p}`));
  }
  return h.endsWith(".backblazeb2.com") || h === "backblazeb2.com";
}
