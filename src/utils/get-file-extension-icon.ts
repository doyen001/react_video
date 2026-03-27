const ICON_MAP: Record<string, string> = {
  pdf: "pdf.png",
  mp4: "video.png",
  mov: "video.png",
  default: "generic.png",
};

export function getFileExtensionIcon(path: string): {
  extension: string;
  icon: string;
} {
  const clean = path.split("?")[0].split("#")[0];
  const ext = clean.split(".").pop()?.toLowerCase() ?? "file";
  const icon = ICON_MAP[ext] ?? ICON_MAP.default;
  return { extension: ext, icon };
}
