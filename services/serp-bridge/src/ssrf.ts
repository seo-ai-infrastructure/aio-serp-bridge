import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "metadata.google.internal",
  "metadata",
  "instance-data",
]);

function isPrivateOrLocalIp(ip: string): boolean {
  if (ip === "::1" || ip === "0:0:0:0:0:0:0:1") return true;
  if (ip.startsWith("fe80:") || ip.startsWith("fc00:") || ip.startsWith("fd")) return true;
  const v4 = isIP(ip);
  if (v4 === 4) {
    const parts = ip.split(".").map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1]! >= 16 && parts[1]! <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 0) return true;
  }
  return false;
}

export class SsrfBlockedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SsrfBlockedError";
  }
}

/** Resolve and validate a public http(s) URL for server-side fetch. */
export async function assertPublicHttpUrl(urlString: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(urlString);
  } catch {
    throw new SsrfBlockedError("Invalid URL");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new SsrfBlockedError("Only http and https URLs are allowed");
  }
  if (url.username || url.password) {
    throw new SsrfBlockedError("URL must not embed credentials");
  }
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (BLOCKED_HOSTNAMES.has(host) || host.endsWith(".localhost")) {
    throw new SsrfBlockedError("Hostname is not allowed");
  }
  const literal = isIP(host);
  if (literal) {
    if (isPrivateOrLocalIp(host)) throw new SsrfBlockedError("Target IP is not public");
    return url;
  }
  const answers = await lookup(host, { all: true, verbatim: true });
  for (const a of answers) {
    if (isPrivateOrLocalIp(a.address)) {
      throw new SsrfBlockedError("Target hostname resolves to a private or local IP");
    }
  }
  return url;
}