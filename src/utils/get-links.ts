const URL_RE = /https?:\/\/[^\s<>"{}|\\^`[\]]+/gi;

export function getLinks(text: string): string[] {
  return text.match(URL_RE) ?? [];
}
