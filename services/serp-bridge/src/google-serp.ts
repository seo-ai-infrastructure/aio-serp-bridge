import type { SerpSearchResult } from "./types.js";
import { extractSerpDom } from "./dom-extract.js";
import { SERP_EXTRACTION_VERSION } from "./types.js";

export interface GoogleSearchOptions {
  query: string;
  region?: string;
  language?: string;
  timeoutMs?: number;
  compareUrl?: string;
}

export function buildGoogleSearchUrl(
  query: string,
  language = "en",
  region = "US",
): string {
  const params = new URLSearchParams({
    q: query,
    hl: language,
    gl: region.toLowerCase(),
    pws: "0",
    num: "10",
  });
  return `https://www.google.com/search?${params.toString()}`;
}

export async function fetchGoogleSerpWithBrowser(
  page: {
    goto: (url: string, opts?: object) => Promise<unknown>;
    title: () => Promise<string>;
    evaluate: (
      fn: (compareUrl: string | undefined) => unknown,
      arg: string | undefined,
    ) => Promise<ReturnType<typeof extractSerpDom>>;
  },
  opts: GoogleSearchOptions,
): Promise<SerpSearchResult> {
  const url = buildGoogleSearchUrl(
    opts.query,
    opts.language,
    opts.region,
  );
  await page.goto(url, {
    waitUntil: "domcontentloaded",
    timeout: opts.timeoutMs ?? 45000,
  });
  await new Promise((r) => setTimeout(r, 1500));

  const title = await page.title();
  if (/unusual traffic|sorry/i.test(title)) {
    return {
      query: opts.query,
      engine: "google",
      fetchedAt: new Date().toISOString(),
      region: opts.region ?? "US",
      language: opts.language ?? "en",
      extractionVersion: SERP_EXTRACTION_VERSION,
      aiOverview: {
        present: false,
        paragraphs: [],
        listItems: [],
        citations: [],
        inlineLinks: [],
        relatedQuestions: [],
        yourSiteCited: false,
      },
      organic: [],
      error: "google_blocked",
      remediation:
        "Google showed a bot interstitial. Use residential proxy, headless=false, humanize=true, or retry later.",
    };
  }

  const dom = await page.evaluate(extractSerpDom, opts.compareUrl);

  return {
    query: opts.query,
    engine: "google",
    fetchedAt: new Date().toISOString(),
    region: opts.region ?? "US",
    language: opts.language ?? "en",
    extractionVersion: SERP_EXTRACTION_VERSION,
    aiOverview: dom.aiOverview,
    organic: dom.organic,
    yourUrlRank: dom.yourUrlRank,
    warnings: dom.warnings.length ? dom.warnings : undefined,
  };
}
