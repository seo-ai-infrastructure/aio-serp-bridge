/** NDCG@k for binary relevance labels keyed by item id. */
export function ndcgAtK(
  rankedIds: string[],
  relevantIds: Set<string>,
  k: number,
): number {
  const top = rankedIds.slice(0, k);
  if (!relevantIds.size || !top.length) return 0;

  let dcg = 0;
  for (let i = 0; i < top.length; i++) {
    const rel = relevantIds.has(top[i]!) ? 1 : 0;
    if (rel) dcg += 1 / Math.log2(i + 2);
  }

  const ideal = [...relevantIds].slice(0, k);
  let idcg = 0;
  for (let i = 0; i < ideal.length; i++) {
    idcg += 1 / Math.log2(i + 2);
  }
  return idcg === 0 ? 0 : dcg / idcg;
}

/** Precision@k: fraction of top-k that are relevant. */
export function precisionAtK(
  rankedIds: string[],
  relevantIds: Set<string>,
  k: number,
): number {
  const top = rankedIds.slice(0, k);
  if (!top.length) return 0;
  let hits = 0;
  for (const id of top) {
    if (relevantIds.has(id)) hits += 1;
  }
  return hits / top.length;
}

export interface TuningGridPoint {
  driftWindow: number;
  penalty: number;
  ndcg: number;
  precision: number;
}

export function pickBestGridPoint(
  grid: TuningGridPoint[],
): TuningGridPoint | null {
  if (!grid.length) return null;
  return [...grid].sort((a, b) => {
    if (b.ndcg !== a.ndcg) return b.ndcg - a.ndcg;
    return b.precision - a.precision;
  })[0]!;
}
