export type QueryCoverageBand = "strong" | "weak" | "missing";

export interface QueryCoverageRow {
  query: string;
  score: number;
  band: QueryCoverageBand;
  bestPassageIdx: number | null;
  bestPassageScore: number | null;
}

const DEFAULT_STRONG = 55;
const DEFAULT_WEAK = 30;

export function queryCoverageBand(
  score: number,
  strongAt = DEFAULT_STRONG,
  weakAt = DEFAULT_WEAK,
): QueryCoverageBand {
  if (score >= strongAt) return "strong";
  if (score >= weakAt) return "weak";
  return "missing";
}

export function buildQueryCoverage(
  queries: string[],
  queryScores: Record<string, number>,
  bestPassageByQuery: Record<
    string,
    { idx: number; score: number } | undefined
  >,
  sort: "score-asc" | "score-desc" | "query" = "score-asc",
): QueryCoverageRow[] {
  const rows: QueryCoverageRow[] = queries.map((query) => {
    const score = queryScores[query] ?? 0;
    const best = bestPassageByQuery[query];
    return {
      query,
      score,
      band: queryCoverageBand(score),
      bestPassageIdx: best?.idx ?? null,
      bestPassageScore: best?.score ?? null,
    };
  });
  if (sort === "query") {
    return rows.sort((a, b) => a.query.localeCompare(b.query));
  }
  if (sort === "score-desc") {
    return rows.sort((a, b) => b.score - a.score || a.query.localeCompare(b.query));
  }
  return rows.sort((a, b) => a.score - b.score || a.query.localeCompare(b.query));
}
