import type { TypedFact } from "./types.js";

function factId(): string {
  return `f-markup-${Math.random().toString(36).slice(2, 9)}`;
}

/** Flatten JSON-LD LocalBusiness-style node into typed facts (markup side). */
export function typedFactsFromJsonLd(
  jsonLd: Record<string, unknown> | null,
  subjectLabel: string,
): TypedFact[] {
  if (!jsonLd) return [];
  const facts: TypedFact[] = [];
  const typeRaw = jsonLd["@type"];
  const subjectTypeRaw =
    (Array.isArray(typeRaw) ? typeRaw[0] : typeRaw) ?? "LocalBusiness";
  const subjectType = String(subjectTypeRaw) as TypedFact["subjectType"];
  const subjectId = "markup:root";

  const push = (property: string, object: unknown, objectType?: string) => {
    if (object === undefined || object === null) return;
    if (typeof object === "object") {
      if (property === "address" && object && !Array.isArray(object)) {
        const a = object as Record<string, unknown>;
        const line = [a.streetAddress, a.addressLocality, a.addressRegion, a.postalCode]
          .filter(Boolean)
          .join(", ");
        if (line) {
          facts.push({
            id: factId(),
            subjectId,
            subjectLabel,
            subjectType,
            property: "address",
            object: line,
            sourceSentence: "(JSON-LD)",
          });
        }
        return;
      }
      if (property === "geo" && object && !Array.isArray(object)) {
        const g = object as Record<string, unknown>;
        const coord = [g.latitude, g.longitude].filter(Boolean).join(", ");
        if (coord) {
          facts.push({
            id: factId(),
            subjectId,
            subjectLabel,
            subjectType,
            property: "geo",
            object: coord,
            sourceSentence: "(JSON-LD)",
          });
        }
      }
      return;
    }
    facts.push({
      id: factId(),
      subjectId,
      subjectLabel,
      subjectType: (objectType
        ? String(objectType)
        : subjectType) as TypedFact["subjectType"],
      property,
      object: String(object),
      sourceSentence: "(JSON-LD)",
    });
  };

  push("name", jsonLd.name);
  push("telephone", jsonLd.telephone);
  push("url", jsonLd.url);
  push("priceRange", jsonLd.priceRange);
  push("address", jsonLd.address);
  push("geo", jsonLd.geo);
  if (jsonLd.areaServed) {
    const areas = Array.isArray(jsonLd.areaServed) ? jsonLd.areaServed : [jsonLd.areaServed];
    for (const a of areas) {
      if (typeof a === "string") push("areaServed", a);
      else if (a && typeof a === "object") push("areaServed", (a as { name?: string }).name);
    }
  }
  if (jsonLd.sameAs) {
    const links = Array.isArray(jsonLd.sameAs) ? jsonLd.sameAs : [jsonLd.sameAs];
    for (const link of links) push("sameAs", link);
  }
  if (jsonLd.openingHoursSpecification) {
    const specs = Array.isArray(jsonLd.openingHoursSpecification)
      ? jsonLd.openingHoursSpecification
      : [jsonLd.openingHoursSpecification];
    for (const spec of specs) {
      if (spec && typeof spec === "object") {
        const s = spec as Record<string, unknown>;
        const desc = [s.dayOfWeek, s.opens, s.closes].filter(Boolean).join(" ");
        if (desc) push("openingHoursSpecification", desc);
      }
    }
  } else if (jsonLd.openingHours) {
    const hours = Array.isArray(jsonLd.openingHours)
      ? jsonLd.openingHours.join("; ")
      : jsonLd.openingHours;
    push("openingHoursSpecification", hours);
  }

  return facts;
}