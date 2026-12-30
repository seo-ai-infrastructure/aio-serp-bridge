import {
  ALLOWED_SCHEMA_ORG_PROPERTIES,
  isAllowedSchemaOrgProperty,
  normalizeBusinessJsonLdType,
} from "./allowlist.js";
import { SCHEMA_ORG_CONTEXT } from "./vocabulary.js";
import type { TypedFact } from "./types.js";
import type { MarkupDiffResult } from "./types.js";

function structuredValue(property: string, textValue: string): unknown {
  if (property === "address") {
    return { "@type": "PostalAddress", streetAddress: textValue };
  }
  if (property === "geo") {
    const parts = textValue.split(/,\s*/).map((x) => Number(x.trim()));
    if (parts.length === 2 && parts.every((n) => Number.isFinite(n))) {
      return { "@type": "GeoCoordinates", latitude: parts[0], longitude: parts[1] };
    }
    return undefined;
  }
  if (property === "openingHoursSpecification") {
    return { "@type": "OpeningHoursSpecification", description: textValue };
  }
  if (property === "hasCredential") {
    return { "@type": "EducationalOccupationalCredential", name: textValue };
  }
  if (property === "foundingDate") {
    const year = textValue.match(/\b(19|20)\d{2}\b/)?.[0];
    return year ?? textValue;
  }
  return textValue;
}

/** Build paste-ready JSON-LD for text facts missing from existing markup only. */
export function generateSupplementalJsonLd(
  businessName: string,
  businessType: string,
  markupDiff: MarkupDiffResult,
  existingJsonLd: Record<string, unknown> | null,
): string {
  const node: Record<string, unknown> = {
    "@context": SCHEMA_ORG_CONTEXT,
    "@type": normalizeBusinessJsonLdType(businessType),
  };
  if (!existingJsonLd?.name && businessName) node.name = businessName;

  for (const item of markupDiff.textNotInMarkup) {
    if (!isAllowedSchemaOrgProperty(item.property)) continue;

    if (item.property === "areaServed") {
      const cur = node.areaServed;
      const list = Array.isArray(cur) ? cur : cur ? [cur] : [];
      list.push(item.textValue);
      node.areaServed = list;
      continue;
    }
    if (item.property === "makesOffer") {
      const cur = node.hasOfferCatalog;
      const offers =
        cur && typeof cur === "object"
          ? (cur as { itemListElement?: unknown[] })
          : { itemListElement: [] };
      const els = [...(offers.itemListElement ?? [])];
      els.push({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: item.textValue },
      });
      node.hasOfferCatalog = {
        "@type": "OfferCatalog",
        itemListElement: els,
      };
      continue;
    }
    if (item.property === "hasOfferCatalog") {
      node.hasOfferCatalog = {
        "@type": "OfferCatalog",
        name: item.textValue,
      };
      continue;
    }
    if (item.property in node) continue;
    const val = structuredValue(item.property, item.textValue);
    if (val !== undefined) node[item.property] = val;
  }

  const pruned: Record<string, unknown> = {
    "@context": node["@context"],
    "@type": node["@type"],
  };
  for (const key of Object.keys(node)) {
    if (key.startsWith("@")) continue;
    if (ALLOWED_SCHEMA_ORG_PROPERTIES.has(key)) pruned[key] = node[key];
  }

  return JSON.stringify(pruned, null, 2);
}

export function inferBusinessType(facts: TypedFact[], fallback = "LocalBusiness"): string {
  const counts = new Map<string, number>();
  for (const f of facts) {
    if (f.subjectType && f.subjectType !== "Service" && f.subjectType !== "Offer") {
      counts.set(f.subjectType, (counts.get(f.subjectType) ?? 0) + 1);
    }
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return normalizeBusinessJsonLdType(top?.[0] ?? fallback);
}