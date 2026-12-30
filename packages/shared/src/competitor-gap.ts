export interface TripleLike {
  subject: string;
  predicate: string;
  object: string;
}

export interface CompetitorGapTriple {
  subject: string;
  predicate: string;
  object: string;
  seenOn: string[];
}

export interface CompetitorGapEntity {
  entity: string;
  seenOn: string[];
}

function tripleKey(t: TripleLike): string {
  return `${t.subject.trim().toLowerCase()}\0${t.predicate.trim().toLowerCase()}\0${t.object.trim().toLowerCase()}`;
}

function entityKey(s: string): string {
  return s.trim().toLowerCase();
}

/** Triples / entities present on any competitor but absent from your page. */
export function competitorContentGap(
  yours: TripleLike[],
  competitors: { url: string; triples: TripleLike[] }[],
): { missingTriples: CompetitorGapTriple[]; missingEntities: CompetitorGapEntity[] } {
  const yourKeys = new Set(yours.map(tripleKey));
  const yourEntities = new Set<string>();
  for (const t of yours) {
    yourEntities.add(entityKey(t.subject));
    yourEntities.add(entityKey(t.object));
  }

  const tripleMap = new Map<string, CompetitorGapTriple>();
  const entityMap = new Map<string, CompetitorGapEntity>();

  for (const comp of competitors) {
    for (const t of comp.triples) {
      const k = tripleKey(t);
      if (yourKeys.has(k)) continue;
      const row = tripleMap.get(k) ?? {
        subject: t.subject,
        predicate: t.predicate,
        object: t.object,
        seenOn: [],
      };
      if (!row.seenOn.includes(comp.url)) row.seenOn.push(comp.url);
      tripleMap.set(k, row);

      for (const entity of [t.subject, t.object]) {
        const ek = entityKey(entity);
        if (yourEntities.has(ek)) continue;
        const er = entityMap.get(ek) ?? { entity, seenOn: [] };
        if (!er.seenOn.includes(comp.url)) er.seenOn.push(comp.url);
        entityMap.set(ek, er);
      }
    }
  }

  const missingTriples = [...tripleMap.values()].sort((a, b) =>
    a.subject.localeCompare(b.subject),
  );
  const missingEntities = [...entityMap.values()].sort((a, b) =>
    a.entity.localeCompare(b.entity),
  );
  return { missingTriples, missingEntities };
}
