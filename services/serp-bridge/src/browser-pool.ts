import { launch } from "cloakbrowser";
import type { Browser } from "playwright-core";

function proxyFromEnv(): string | undefined {
  const raw = process.env.PROXY_URL?.trim();
  if (!raw) return undefined;
  try {
    const u = new URL(raw);
    if (u.protocol !== "http:" && u.protocol !== "https:" && u.protocol !== "socks5:") {
      console.warn("PROXY_URL ignored: unsupported scheme", u.protocol);
      return undefined;
    }
    return raw;
  } catch (e) {
    console.warn("PROXY_URL ignored:", e instanceof Error ? e.message : String(e));
    return undefined;
  }
}

const MAX_CONCURRENCY = Math.max(
  1,
  Math.min(8, Number(process.env.FETCH_CONCURRENCY ?? 2) || 2),
);

let active = 0;
const waiters: Array<() => void> = [];

function acquire(): Promise<void> {
  return new Promise((resolve) => {
    if (active < MAX_CONCURRENCY) {
      active += 1;
      resolve();
      return;
    }
    waiters.push(() => {
      active += 1;
      resolve();
    });
  });
}

function release(): void {
  active -= 1;
  const next = waiters.shift();
  if (next) next();
}

let browser: Browser | null = null;
let launching: Promise<Browser> | null = null;

async function launchBrowser(): Promise<Browser> {
  const proxy = proxyFromEnv();
  const instance = await launch({
    headless: process.env.CLOAK_HEADLESS !== "0",
    humanize: process.env.CLOAK_HUMANIZE !== "0",
    ...(proxy ? { proxy } : {}),
  });
  return instance;
}

async function getBrowser(): Promise<Browser> {
  if (browser && !browser.isConnected()) {
    browser = null;
  }
  if (browser) return browser;
  if (launching) return launching;
  launching = launchBrowser()
    .then((b) => {
      browser = b;
      launching = null;
      b.on("disconnected", () => {
        if (browser === b) browser = null;
      });
      return b;
    })
    .catch((e) => {
      launching = null;
      throw e;
    });
  return launching;
}

async function disposeBrowser(): Promise<void> {
  const b = browser;
  browser = null;
  if (b) await b.close().catch(() => {});
}

function isBrowserDisconnectError(e: unknown): boolean {
  const msg = e instanceof Error ? e.message : String(e);
  return /target closed|browser has been closed|connection closed|crashed/i.test(msg);
}

export async function withCloakPage<T>(
  fn: (page: Awaited<ReturnType<Browser["newPage"]>>) => Promise<T>,
): Promise<T> {
  await acquire();
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const b = await getBrowser();
        const page = await b.newPage();
        try {
          return await fn(page);
        } finally {
          await page.close().catch(() => {});
        }
      } catch (e) {
        if (attempt === 0 && isBrowserDisconnectError(e)) {
          await disposeBrowser();
          continue;
        }
        throw e;
      }
    }
    throw new Error("Cloak browser unavailable");
  } finally {
    release();
  }
}