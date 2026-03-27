export function isUrlSafeForFetch(url: string): boolean {
  try {
    const { hostname, protocol } = new URL(url);
    const h = hostname.toLowerCase();
    if (process.env.NODE_ENV === "development") {
      return ["http:", "https:"].includes(protocol);
    }
    if (["localhost", "127.0.0.1", "::1"].includes(h)) return false;
    if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return false;
    if (h === "169.254.169.254" || h.endsWith(".internal")) return false;
    return true;
  } catch {
    return false;
  }
}
