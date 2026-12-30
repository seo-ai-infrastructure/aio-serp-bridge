import type { CompetitorOntologyGap, TypedFact } from "./types.js";

function propertyKey(property: string, object: string): string {
  return `${property}\0${object.trim().toLowerCase()}`;
}

export function compareOntologyToCompetitors(
  yours: TypedFact[],
  competitors: { url: string; facts: TypedFact[] }[],
): CompetitorOntologyGap[] {
  const yourKeys = new Set(yours.map((f) => propertyKey(f.property, f.object)));
  const yourProps = new Set(yours.map((f) => f.property));
  const map = new Map<string, CompetitorOntologyGap>();

  for (const comp of competitors) {
    for (const f of comp.facts) {
      const pk = propertyKey(f.property, f.object);
      if (yourKeys.has(pk)) continue;
      const propOnly = !yourProps.has(f.property);
      const mapKey = propOnly ? `prop:${f.property}` : pk;
      const row = map.get(mapKey) ?? {
        property: f.property,
        exampleObject: f.object,
        seenOn: [],
      };
      if (!row.seenOn.includes(comp.url)) row.seenOn.push(comp.url);
      if (!map.has(mapKey)) map.set(mapKey, row);
    }
  }

  return [...map.values()].sort((a, b) => a.property.localeCompare(b.property));
}