export function getEmbedUrl(url: string): {
  canEmbed: boolean;
  embedUrl: string | null;
  platform: string;
} {
  const lower = url.toLowerCase();
  if (lower.includes("youtube.com") || lower.includes("youtu.be")) {
    return { canEmbed: true, embedUrl: url, platform: "YouTube" };
  }
  return { canEmbed: false, embedUrl: null, platform: "Web" };
}
