import type { CategorizedEntity, EntityCategory } from "./types.js";

const PHONE_RE = /(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/;
const ADDRESS_RE =
  /\d{1,5}\s+[\w\s]{3,40}(?:street|st|avenue|ave|road|rd|boulevard|blvd|drive|dr|lane|ln|way|court|ct)\b/i;
const CREDENTIAL_RE =
  /\b(licensed|insured|bonded|certified|bbb|epa|nate|master plumber|journeyman)\b/i;
const HOURS_RE = /\b(24\/7|24 hours|open daily|monday|sunday|am|pm)\b/i;

function categoryForEntity(name: string, businessHint: string): EntityCategory {
  const n = name.trim();
  const lower = n.toLowerCase();
  if (PHONE_RE.test(n)) return "phone";
  if (ADDRESS_RE.test(n)) return "address";
  if (CREDENTIAL_RE.test(n)) return "credential";
  if (HOURS_RE.test(n)) return "hours";
  if (businessHint && lower.includes(businessHint.trim().toLowerCase().slice(0, 12))) {
    return "brand";
  }
  if (
    /\b(plumb|drain|hvac|roof|electric|clean|repair|install|service|emergency)\w*/i.test(n)
  ) {
    return "service";
  }
  if (
    /\b(city|county|neighborhood|fl|tx|ca|ny|street|park)\b/i.test(n) ||
    /^[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*$/.test(n)
  ) {
    return "location";
  }
  return "other";
}

export function categorizeEntityNames(
  names: string[],
  businessHint: string,
): CategorizedEntity[] {
  const seen = new Set<string>();
  const out: CategorizedEntity[] = [];
  for (const name of names) {
    const key = name.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push({ name: name.trim(), category: categoryForEntity(name, businessHint) });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

export function entitiesFromJsonLd(jsonLd: Record<string, unknown> | null): string[] {
  if (!jsonLd) return [];
  const names: string[] = [];
  const push = (v: unknown) => {
    if (typeof v === "string" && v.trim()) names.push(v.trim());
  };
  push(jsonLd.name);
  push(jsonLd.telephone);
  if (jsonLd.address && typeof jsonLd.address === "object") {
    const a = jsonLd.address as Record<string, unknown>;
    push(a.streetAddress);
    push(a.addressLocality);
    push(a.addressRegion);
  }
  if (Array.isArray(jsonLd.areaServed)) {
    for (const x of jsonLd.areaServed) {
      if (typeof x === "string") push(x);
      else if (x && typeof x === "object") push((x as { name?: string }).name);
    }
  }
  return names;
}

export function entitiesPer100Words(entityCount: number, wordCount: number): number {
  if (wordCount <= 0) return 0;
  return Math.round((entityCount / wordCount) * 1000) / 10;
}