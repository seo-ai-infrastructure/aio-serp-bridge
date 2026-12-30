import {
  looksLikeBrowserErrorPage,
  visibleTextFromHtml,
} from "@aio/shared";
import { assertPublicHttpUrl } from "./ssrf.js";
import { withCloakPage } from "./browser-pool.js";

export type FetchPageRequest = {
  url: string;
  waitFor?: number;
  timeoutMs?: number;
};

export type FetchPageResponse = {
  finalUrl: string;
  status: number;
  title: string;
  html: string;
  text: string;
};

export class FetchPageFailedError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "FetchPageFailedError";
    this.code = code;
  }
}

export async function fetchPageWithCloak(
  input: FetchPageRequest,
): Promise<FetchPageResponse> {
  const target = await assertPublicHttpUrl(input.url);
  const timeoutMs = Math.min(
    Math.max(input.timeoutMs ?? 45_000, 5_000),
    120_000,
  );
  const waitFor = Math.min(Math.max(input.waitFor ?? 1500, 0), 15_000);

  return withCloakPage(async (page) => {
    page.setDefaultNavigationTimeout(timeoutMs);
    const response = await page.goto(target.href, {
      waitUntil: "domcontentloaded",
      timeout: timeoutMs,
    });
    if (waitFor > 0) {
      await new Promise((r) => setTimeout(r, waitFor));
    }
    const html = await page.content();
    const title = await page.title();
    const finalUrl = page.url();
    const status = response?.status() ?? 0;
    const text = visibleTextFromHtml(html);

    if (looksLikeBrowserErrorPage(html, text, finalUrl)) {
      throw new FetchPageFailedError(
        "browser_error_page",
        "The browser returned a network error page (not real site content)",
      );
    }
    if (status >= 400) {
      throw new FetchPageFailedError(
        "http_error",
        `HTTP ${status} for ${finalUrl}`,
      );
    }
    if (text.trim().length < 80) {
      throw new FetchPageFailedError(
        "content_too_short",
        "Page body too short after load",
      );
    }

    return { finalUrl, status, title, html, text };
  });
}