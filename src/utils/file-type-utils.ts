const IMAGE_EXT = /\.(jpe?g|png|gif|webp|svg|bmp|ico|heic|heif)$/i;
const PDF_EXT = /\.pdf$/i;
const VIDEO_EXT = /\.(mp4|m4v|mov|webm|ogv|mkv)$/i;

export function isImageFile(path: string): boolean {
  return IMAGE_EXT.test(path.split("?")[0].split("#")[0]);
}

export function isPdfFile(path: string): boolean {
  return PDF_EXT.test(path.split("?")[0].split("#")[0]);
}

export function isVideoFile(path: string | undefined): boolean {
  if (!path) return false;
  return VIDEO_EXT.test(path.split("?")[0].split("#")[0]);
}
