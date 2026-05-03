export function compactWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

export function stripHtml(value: string): string {
  return value
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&#039;/g, "'");
}

export function messageText(content: string, html?: string): string {
  return compactWhitespace(html ? stripHtml(html) : content);
}

export function displayTitle(value: string | null | undefined, fallback = "EAICoding"): string {
  const title = compactWhitespace(value ?? "");
  return title || fallback;
}

export function shortStatusLine(value: string | null | undefined): string {
  const line = compactWhitespace(value ?? "");
  if (!line) return "桌面端正在处理";
  return line.length > 24 ? `${line.slice(0, 24)}...` : line;
}
