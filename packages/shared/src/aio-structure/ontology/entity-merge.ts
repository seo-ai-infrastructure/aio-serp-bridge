import type { MergedEntity, TypedFact } from "./types.js";

const PHONE_DIGITS = (s: string) => s.replace(/\D/g, "");

export function normalizeBrandKey(label: string): string {
  return label
    .toLowerCase()
    .replace(/\b(llc|inc|corp|co|ltd)\b/g, "")
    .replace(/[^a-z0-9]/g, "")
    .trim();
}

export function entityMergeKey(label: string, property?: string): string {
  if (property === "telephone") {
    const d = PHONE_DIGITS(label);
    if (d.length >= 7) return `tel:${d.slice(-10)}`;
  }
  const brand = normalizeBrandKey(label);
  if (brand.length >= 3) return `brand:${brand}`;
  return `lit:${label.trim().toLowerCase()}`;
}

/** True when subject label is the same business as the primary (not merely any brand: key). */
export function isSameBusinessMention(subjectLabel: string, primaryBusinessLabel: string): boolean {
  const a = normalizeBrandKey(subjectLabel);
  const b = normalizeBrandKey(primaryBusinessLabel);
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length >= 4 && b.includes(a)) return true;
  if (b.length >= 4 && a.includes(b)) return true;
  return false;
}

export function mergeEntityMentions(
  facts: TypedFact[],
  primaryBusinessLabel: string,
): { facts: TypedFact[]; entities: MergedEntity[] } {
  const groups = new Map<string, MergedEntity>();

  const ensure = (key: string, label: string, type: string, preferCanonical?: string) => {
    const g =
      groups.get(key) ??
      ({
        id: key,
        canonicalLabel: preferCanonical ?? label,
        types: [],
        aliases: [],
      } as MergedEntity);
    if (!groups.has(key)) groups.set(key, g);
    if (type && !g.types.includes(type)) g.types.push(type);
    const alias = label.trim();
    if (alias && !g.aliases.includes(alias)) g.aliases.push(alias);
    if (preferCanonical) g.canonicalLabel = preferCanonical;
    else if (
      g.canonicalLabel !== primaryBusinessLabel &&
      alias.length > g.canonicalLabel.length &&
      alias.length < 80
    ) {
      g.canonicalLabel = alias;
    }
    return g;
  };

  const primaryKey = entityMergeKey(primaryBusinessLabel);
  ensure(primaryKey, primaryBusinessLabel, "LocalBusiness", primaryBusinessLabel);

  const mergedFacts = facts.map((f) => {
    const subKey = entityMergeKey(f.subjectLabel, f.property);
    const sameBusiness = isSameBusinessMention(f.subjectLabel, primaryBusinessLabel);
    const useKey = sameBusiness ? primaryKey : subKey;
    const entity = ensure(
      useKey,
      f.subjectLabel,
      f.subjectType,
      useKey === primaryKey ? primaryBusinessLabel : undefined,
    );
    return { ...f, subjectId: entity.id, subjectLabel: entity.canonicalLabel };
  });

  return { facts: mergedFacts, entities: [...groups.values()] };
}