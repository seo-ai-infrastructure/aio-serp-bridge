import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { launch } from "cloakbrowser";
import { fetchForensicDossierLive } from "./forensic-live.js";
import { fetchGoogleSerpWithBrowser } from "./google-serp.js";
import { fetchPageWithCloak, FetchPageFailedError } from "./fetch-page.js";
import { secretsEqual } from "./secrets.js";
import { SsrfBlockedError } from "./ssrf.js";

const PORT = Number(process.env.PORT ?? process.env.SERP_BRIDGE_PORT ?? 9321);
const APP_SECRET = process.env.APP_SECRET ?? "";
const BRIDGE_SECRET = process.env.BRIDGE_SECRET ?? "";

const app = new Hono();

app.get("/health", (c) =>
  c.json({
    ok: true,
    engine: "cloakbrowser",
    fetchConfigured: Boolean(BRIDGE_SECRET),
    proxy: Boolean(process.env.PROXY_URL?.trim()),
  }),
);

function readBearerOrHeader(c: { req: { header: (n: string) => string | undefined } }, names: string[]): string {
  for (const name of names) {
    const v = c.req.header(name);
    if (v) return v;
  }
  const auth = c.req.header("authorization");
  if (auth) return auth.replace(/^Bearer\s+/i, "");
  return "";
}

app.use("/fetch-page", async (c, next) => {
  if (!BRIDGE_SECRET) {
    return c.json({ error: "BRIDGE_SECRET not configured" }, 503);
  }
  const token = readBearerOrHeader(c, ["x-bridge-secret"]);
  if (!secretsEqual(token, BRIDGE_SECRET)) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  await next();
});

app.use("*", async (c, next) => {
  if (c.req.path === "/health" || c.req.path === "/fetch-page") {
    return next();
  }
  if (!APP_SECRET) {
    return c.json({ error: "APP_SECRET not set on serp-bridge" }, 503);
  }
  const token = readBearerOrHeader(c, ["x-app-secret"]);
  if (!secretsEqual(token, APP_SECRET)) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  await next();
});

app.post("/fetch-page", async (c) => {
  const body = (await c.req.json()) as {
    url?: string;
    waitFor?: number;
    timeoutMs?: number;
  };
  if (!body.url?.trim()) return c.json({ error: "url required" }, 400);
  try {
    const result = await fetchPageWithCloak({
      url: body.url.trim(),
      waitFor: body.waitFor,
      timeoutMs: body.timeoutMs,
    });
    return c.json(result);
  } catch (e) {
    if (e instanceof SsrfBlockedError) {
      return c.json({ error: "ssrf_blocked", message: e.message }, 400);
    }
    if (e instanceof FetchPageFailedError) {
      return c.json({ error: e.code, message: e.message }, 502);
    }
    const msg = e instanceof Error ? e.message : String(e);
    return c.json({ error: "fetch_page_failed", message: msg }, 502);
  }
});

app.post("/forensic", async (c) => {
  const body = (await c.req.json()) as {
    query: string;
    region?: string;
    language?: string;
    targetDomain?: string;
    headless?: boolean;
    humanize?: boolean;
  };
  if (!body.query?.trim()) return c.json({ error: "query required" }, 400);
  try {
    const dossier = await fetchForensicDossierLive(body);
    return c.json({ dossier });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return c.json({ error: "forensic_failed", message: msg }, 502);
  }
});

app.post("/search", async (c) => {
  const body = (await c.req.json()) as {
    query: string;
    region?: string;
    language?: string;
    compareUrl?: string;
    headless?: boolean;
    humanize?: boolean;
  };

  if (!body.query?.trim()) {
    return c.json({ error: "query required" }, 400);
  }

  let browser: Awaited<ReturnType<typeof launch>> | null = null;
  try {
    browser = await launch({
      headless: body.headless ?? true,
      humanize: body.humanize ?? true,
    });
    const page = await browser.newPage();
    const result = await fetchGoogleSerpWithBrowser(page, {
      query: body.query.trim(),
      region: body.region,
      language: body.language,
      compareUrl: body.compareUrl,
    });
    return c.json(result);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return c.json({ error: "serp_fetch_failed", message: msg }, 502);
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
});

serve({ fetch: app.fetch, port: PORT, hostname: "0.0.0.0" }, () => {
  console.log(`SERP bridge (CloakBrowser) listening on 0.0.0.0:${PORT}`);
});