import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { launch } from "cloakbrowser";
import { buildGoogleSearchUrl } from "./google-serp.js";
import type { ForensicDossier } from "@aio/shared";

const __dir = dirname(fileURLToPath(import.meta.url));

function loadForensicBundle(): string {
  const paths = [
    join(__dir, "../../../packages/shared/dist/forensic-iife.js"),
    join(__dir, "../../packages/shared/dist/forensic-iife.js"),
  ];
  for (const p of paths) {
    try {
      return readFileSync(p, "utf8");
    } catch {
      /* try next */
    }
  }
  throw new Error(
    "forensic-iife.js not found. Run: npm run build -w @aio/shared",
  );
}

export async function fetchForensicDossierLive(opts: {
  query: string;
  region?: string;
  language?: string;
  targetDomain?: string;
  headless?: boolean;
  humanize?: boolean;
}): Promise<ForensicDossier> {
  let browser: Awaited<ReturnType<typeof launch>> | null = null;
  try {
    browser = await launch({
      headless: opts.headless ?? true,
      humanize: opts.humanize ?? true,
    });
    const page = await browser.newPage();
    const url = buildGoogleSearchUrl(
      opts.query,
      opts.language,
      opts.region,
    );
    await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    await new Promise((r) => setTimeout(r, 2000));

    const title = await page.title();
    if (/unusual traffic|sorry/i.test(title)) {
      return {
        meta: {
          query: opts.query,
          timestamp: new Date().toISOString(),
          url,
          totalClaimClusters: 0,
          diagnostics: ["google_blocked"],
        },
        clusters: [],
      };
    }

    const bundle = loadForensicBundle();
    await page.addScriptTag({ content: bundle });
    const dossier = await page.evaluate((targetDomain) => {
      const w = window as Window & {
        AIOForensic?: unknown;
        runForensicAudit?: (t?: string | null) => ForensicDossier;
      };
      if (typeof w.runForensicAudit === "function") {
        return w.runForensicAudit(targetDomain ?? null);
      }
      return {
        meta: {
          query: null,
          timestamp: new Date().toISOString(),
          url: location.href,
          totalClaimClusters: 0,
          diagnostics: ["auditor_bundle_failed"],
        },
        clusters: [],
      } as ForensicDossier;
    }, opts.targetDomain ?? null);

    if (opts.targetDomain) {
      dossier.meta.targetDomain = opts.targetDomain;
    }
    return dossier;
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}
