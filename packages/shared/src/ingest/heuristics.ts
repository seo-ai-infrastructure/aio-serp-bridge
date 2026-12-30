/** Strip tags and collapse whitespace for word counting. */
export function visibleTextFromHtml(html: string): string {
  let s = html.replace(/<script[\s\S]*?<\/script>/gi, " ");
  s = s.replace(/<style[\s\S]*?<\/style>/gi, " ");
  s = s.replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
  s = s.replace(/<!--[\s\S]*?-->/g, " ");
  s = s.replace(/<[^>]+>/g, " ");
  s = s.replace(/\s+/g, " ").trim();
  return s;
}

export function countVisibleWords(html: string): number {
  const text = visibleTextFromHtml(html);
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

const SPA_SHELL_PATTERNS = [
  /\bid=["']root["']/i,
  /\bid=["']__next["']/i,
  /\bid=["']app["']/i,
  /\bng-version=/i,
  /data-reactroot/i,
  /You need to enable JavaScript to run this app/i,
];

export function looksLikeSpaShell(html: string): boolean {
  const words = countVisibleWords(html);
  if (words >= 100) return false;
  const lower = html.toLowerCase();
  const hasShell =
    SPA_SHELL_PATTERNS.some((p) => p.test(html)) ||
    (lower.includes("<body") && words < 40);
  return hasShell && words < 100;
}

const BOT_WALL_PATTERNS = [
  /attention required[\s!|]*cloudflare/i,
  /cf-browser-verification/i,
  /checking your browser before accessing/i,
  /verify you are human/i,
  /access denied/i,
  /403\s*-\s*forbidden/i,
  /access to this page is forbidden/i,
  /<title>\s*403\b/i,
  /please enable cookies/i,
  /unusual traffic from your computer network/i,
  /captcha/i,
  /bot detection/i,
  /are you a robot/i,
];

export function looksLikeBotWall(html: string, plain?: string): boolean {
  const text = plain ?? visibleTextFromHtml(html);
  return BOT_WALL_PATTERNS.some((p) => p.test(text) || p.test(html));
}

const BROWSER_ERROR_PATTERNS = [
  /this site can['']t be reached/i,
  /this page (?:isn't|is not) (?:working|available)/i,
  /err_connection_reset/i,
  /\bERR_[A-Z0-9_]+\b/,
  /net::ERR_/i,
  /dns_probe_finished/i,
  /the connection was reset/i,
  /unexpectedly closed the connection/i,
  /ssl protocol error/i,
  /http\/2 protocol error/i,
  /chrome-error:/i,
  /chromewebdata/i,
  /interstitial-wrapper/i,
  /class=["'][^"']*neterror/i,
  /error-code["']?\s*>/i,
  /aw, snap!/i,
];

export function hostnameFromPageUrl(pageUrl: string): string | null {
  try {
    return new URL(pageUrl).hostname.replace(/^www\./i, "");
  } catch {
    return null;
  }
}

function extractHtmlTitle(html: string): string {
  const m = /<title[^>]*>([^<]*)<\/title>/i.exec(html);
  return m?.[1]?.trim() ?? "";
}

/** Chromium neterror interstitials and other non-page network failure HTML. */
export function looksLikeBrowserErrorPage(
  html: string,
  plain?: string,
  pageUrl?: string,
): boolean {
  const text = plain ?? visibleTextFromHtml(html);
  if (BROWSER_ERROR_PATTERNS.some((p) => p.test(text) || p.test(html))) {
    return true;
  }
  if (!text.trim() && html.length > 0 && html.length < 2048) {
    return BROWSER_ERROR_PATTERNS.some((p) => p.test(html));
  }

  const host = pageUrl ? hostnameFromPageUrl(pageUrl) : null;
  const title = extractHtmlTitle(html);
  if (host && title.toLowerCase() === host.toLowerCase()) {
    if (
      /can't be reached|connection was reset|ERR_|refused|unreachable/i.test(text)
    ) {
      return true;
    }
  }

  return false;
}

export function ingestContentTooShort(text: string, minChars = 100): boolean {
  return text.trim().length < minChars;
}

export type IngestPath = "fetch" | "rendered" | "mock" | "paste" | "cloak";
