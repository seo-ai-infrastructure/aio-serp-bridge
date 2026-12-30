/** Normalize hostname for comparisons (strip www., lower-case). */
export function normalizeHostname(host: string): string {
  return host.replace(/^www\./i, "").toLowerCase();
}

export function hostnameFromUrl(url: string): string | null {
  try {
    return normalizeHostname(new URL(url).hostname);
  } catch {
    return null;
  }
}

/** True when `url` belongs to `domain` (apex or subdomain). */
export function urlMatchesDomain(url: string, domain: string): boolean {
  const h = hostnameFromUrl(url);
  const d = normalizeHostname(domain.trim());
  if (!h || !d) return false;
  return h === d || h.endsWith(`.${d}`);
}

export function domainFromUrl(url: string): string | null {
  return hostnameFromUrl(url);
}