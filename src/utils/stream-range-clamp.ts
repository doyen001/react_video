/**
 * Limits how many bytes we ask the origin for in a single Range request,
 * so proxies / serverless layers are less likely to timeout on one huge response.
 * Override with `STREAM_MAX_CHUNK_BYTES` (decimal integer, bytes). Default 8 MiB.
 */
const DEFAULT_MAX_CHUNK_BYTES = 8 * 1024 * 1024;
const MIN_CHUNK_BYTES = 1024;

export function getStreamMaxChunkBytes(): number {
  const raw = process.env.STREAM_MAX_CHUNK_BYTES?.trim();
  if (!raw) return DEFAULT_MAX_CHUNK_BYTES;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < MIN_CHUNK_BYTES) {
    return DEFAULT_MAX_CHUNK_BYTES;
  }
  return n;
}

/**
 * Clamps a single-range `bytes=` request so we never forward a span wider than `maxChunkBytes`.
 * Passes through: missing header, non-bytes unit, multi-range, suffix-only (`bytes=-N`).
 */
export function clampRangeHeaderForUpstream(
  rangeHeader: string | null,
  maxChunkBytes: number,
): string | null {
  if (!rangeHeader) return null;
  const trimmed = rangeHeader.trim();
  if (!/^bytes=/i.test(trimmed)) {
    return rangeHeader;
  }
  const eq = trimmed.indexOf("=");
  const spec = trimmed.slice(eq + 1).trim();
  if (spec.includes(",")) {
    return rangeHeader;
  }
  if (spec.startsWith("-")) {
    return rangeHeader;
  }
  const dash = spec.indexOf("-");
  if (dash === -1) {
    return rangeHeader;
  }
  const startStr = spec.slice(0, dash);
  const endStr = spec.slice(dash + 1);
  const start = Number.parseInt(startStr, 10);
  if (!Number.isFinite(start) || start < 0) {
    return rangeHeader;
  }
  if (endStr === "") {
    const end = start + maxChunkBytes - 1;
    return `bytes=${start}-${end}`;
  }
  const end = Number.parseInt(endStr, 10);
  if (!Number.isFinite(end) || end < start) {
    return rangeHeader;
  }
  const length = end - start + 1;
  if (length <= maxChunkBytes) {
    return rangeHeader;
  }
  const newEnd = start + maxChunkBytes - 1;
  return `bytes=${start}-${newEnd}`;
}
