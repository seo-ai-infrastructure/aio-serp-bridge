/** Remove chrome tags before markdown conversion. */
export function stripChromeTags(html: string): string {
  let s = html;
  const blockTags =
    /<(script|style|nav|footer|header|noscript|iframe)[\s\S]*?<\/\1>/gi;
  s = s.replace(blockTags, "");
  s = s.replace(/<(script|style|nav|footer|header|noscript|iframe)[^>]*\/>/gi, "");
  return s;
}

function headingToMd(match: string, level: string, inner: string): string {
  const n = level.length;
  const text = stripInlineTags(inner).trim();
  return text ? `${"#".repeat(n)} ${text}\n\n` : "";
}

function stripInlineTags(s: string): string {
  return s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

/** Lightweight HTML → Markdown for main content (headings, lists, paragraphs). */
export function htmlToMarkdown(html: string): string {
  let s = stripChromeTags(html);
  s = s.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, headingToMd);
  s = s.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => {
    const t = stripInlineTags(inner);
    return t ? `- ${t}\n` : "";
  });
  s = s.replace(/<\/(p|div|section|article|main)>/gi, "\n\n");
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<[^>]+>/g, "");
  s = s.replace(/&nbsp;/gi, " ");
  s = s.replace(/&amp;/gi, "&");
  s = s.replace(/&lt;/gi, "<");
  s = s.replace(/&gt;/gi, ">");
  s = s.replace(/\n{3,}/g, "\n\n");
  return s.trim();
}
