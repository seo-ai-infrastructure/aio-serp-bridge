import type { ScoreUrlsResultRow } from "./types.js";

export interface AuditRunSnapshot {
  id: string;
  createdAt: string;
  query: string;
  driftWindow: number;
  penalty: number;
  results: ScoreUrlsResultRow[];
}

export interface UrlLevelDiffRow {
  url: string;
  rankA: number | null;
  rankB: number | null;
  rankDelta: number | null;
  scoreA: number | null;
  scoreB: number | null;
  scoreDelta: number | null;
  statusA: string | null;
  statusB: string | null;
  statusFlipped: boolean;
}

function bestByUrl(results: ScoreUrlsResultRow[]): Map<string, ScoreUrlsResultRow> {
  const m = new Map<string, ScoreUrlsResultRow>();
  const sorted = [...results].sort((a, b) => b.finalScore - a.finalScore);
  for (const r of sorted) {
    if (!m.has(r.url)) m.set(r.url, r);
  }
  return m;
}

function urlRanks(results: ScoreUrlsResultRow[]): Map<string, number> {
  const sorted = [...results].sort((a, b) => b.finalScore - a.finalScore);
  const seen = new Set<string>();
  const ranks = new Map<string, number>();
  let rank = 1;
  for (const r of sorted) {
    if (seen.has(r.url)) continue;
    seen.add(r.url);
    ranks.set(r.url, rank++);
  }
  return ranks;
}

export function diffAuditRuns(a: AuditRunSnapshot, b: AuditRunSnapshot): {
  queryMatch: boolean;
  rows: UrlLevelDiffRow[];
} {
  const bestA = bestByUrl(a.results);
  const bestB = bestByUrl(b.results);
  const rankA = urlRanks(a.results);
  const rankB = urlRanks(b.results);
  const urls = new Set([...bestA.keys(), ...bestB.keys()]);
  const rows: UrlLevelDiffRow[] = [];

  for (const url of urls) {
    const ra = bestA.get(url);
    const rb = bestB.get(url);
    const rnkA = rankA.get(url) ?? null;
    const rnkB = rankB.get(url) ?? null;
    const statusA = ra?.status ?? null;
    const statusB = rb?.status ?? null;
    rows.push({
      url,
      rankA: rnkA,
      rankB: rnkB,
      rankDelta:
        rnkA != null && rnkB != null ? rnkB - rnkA : null,
      scoreA: ra?.finalScore ?? null,
      scoreB: rb?.finalScore ?? null,
      scoreDelta:
        ra && rb ? rb.finalScore - ra.finalScore : null,
      statusA,
      statusB,
      statusFlipped: Boolean(statusA && statusB && statusA !== statusB),
    });
  }

  rows.sort((x, y) => {
    const da = Math.abs(x.rankDelta ?? 0);
    const db = Math.abs(y.rankDelta ?? 0);
    return db - da;
  });

  return { queryMatch: a.query === b.query, rows };
}
