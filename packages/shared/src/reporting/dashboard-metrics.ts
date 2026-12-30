import type { StructureAuditPayload } from "../aio-structure/types.js";
import type {
  ClientGroupSummary,
  DashboardKpis,
  DashboardRunRow,
  OpportunityRow,
  ScoreTrendPoint,
} from "./types.js";

export function domainFromUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./i, "");
  } catch {
    return url;
  }
}

export function clientGroupKey(row: DashboardRunRow): string {
  if (row.clientLabel?.trim()) return `client:${row.clientLabel.trim().toLowerCase()}`;
  return `domain:${row.domain || domainFromUrl(row.url)}`;
}

export function clientGroupLabel(row: DashboardRunRow): string {
  return row.clientLabel?.trim() || row.domain || domainFromUrl(row.url);
}

export function structureAnswerFirstStats(audit: StructureAuditPayload | null | undefined): {
  pass: number;
  total: number;
} {
  if (!audit?.answerFirst?.length) return { pass: 0, total: 0 };
  const pass = audit.answerFirst.filter((a) => a.pass).length;
  return { pass, total: audit.answerFirst.length };
}

export function structureSchemaGapCount(audit: StructureAuditPayload | null | undefined): number {
  if (!audit) return 0;
  const warnings = audit.facts?.ontology?.validation?.warnings ?? [];
  const errors = audit.facts?.ontology?.validation?.errors ?? [];
  const diff = audit.facts?.ontology?.markupDiff?.textNotInMarkup?.length ?? 0;
  return warnings.length + errors.length + diff;
}

export function computeDashboardKpis(input: {
  runs: DashboardRunRow[];
  structuresByRun: Record<string, StructureAuditPayload | null | undefined>;
  rewrites: { runId: string; delta: number | null; afterComposite: number | null }[];
  creditsUsed: number;
}): DashboardKpis {
  const complete = input.runs.filter((r) => r.status === "complete");
  const scores = complete
    .map((r) => r.overallScore)
    .filter((s): s is number => typeof s === "number" && !Number.isNaN(s));
  const avgAioReadinessScore =
    scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null;

  let answerFirstPassCount = 0;
  let answerFirstTotal = 0;
  let schemaGapCount = 0;
  for (const r of complete) {
    const audit = input.structuresByRun[r.id];
    const af = structureAnswerFirstStats(audit);
    answerFirstPassCount += af.pass;
    answerFirstTotal += af.total;
    schemaGapCount += structureSchemaGapCount(audit);
  }

  const answerFirstPassRate =
    answerFirstTotal > 0
      ? Math.round((answerFirstPassCount / answerFirstTotal) * 1000) / 10
      : null;

  const readyRewrites = input.rewrites.filter(
    (rw) => typeof rw.delta === "number" && rw.delta > 0 && (rw.afterComposite ?? 0) > 0,
  );
  const lifts = readyRewrites.map((r) => r.delta!).filter((d) => !Number.isNaN(d));
  const avgRewriteLift =
    lifts.length > 0 ? Math.round((lifts.reduce((a, b) => a + b, 0) / lifts.length) * 10) / 10 : null;

  return {
    totalRuns: input.runs.length,
    completeRuns: complete.length,
    avgAioReadinessScore,
    answerFirstPassRate,
    answerFirstPassCount,
    answerFirstTotal,
    schemaGapCount,
    rewritesReady: readyRewrites.length,
    avgRewriteLift,
    creditsUsed: input.creditsUsed,
  };
}

export function computeScoreTrends(runs: DashboardRunRow[]): ScoreTrendPoint[] {
  const byDay = new Map<string, number[]>();
  for (const r of runs) {
    if (r.status !== "complete" || r.overallScore == null) continue;
    const day = r.createdAt.slice(0, 10);
    if (!byDay.has(day)) byDay.set(day, []);
    byDay.get(day)!.push(r.overallScore);
  }
  return [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, vals]) => ({
      date,
      avgScore: Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10,
      runCount: vals.length,
    }));
}

export function computeClientGroups(runs: DashboardRunRow[]): ClientGroupSummary[] {
  const map = new Map<string, DashboardRunRow[]>();
  for (const r of runs) {
    const key = clientGroupKey(r);
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(r);
  }
  const out: ClientGroupSummary[] = [];
  for (const [key, rows] of map) {
    const completeScores = rows
      .filter((r) => r.status === "complete" && r.overallScore != null)
      .map((r) => r.overallScore!);
    const sorted = [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    out.push({
      key,
      label: clientGroupLabel(sorted[0]!),
      domain: sorted[0]!.domain || domainFromUrl(sorted[0]!.url),
      runCount: rows.length,
      avgScore:
        completeScores.length > 0
          ? Math.round((completeScores.reduce((a, b) => a + b, 0) / completeScores.length) * 10) / 10
          : null,
      lowestScore: completeScores.length ? Math.min(...completeScores) : null,
      latestRunAt: sorted[0]?.createdAt ?? null,
    });
  }
  return out.sort((a, b) => (b.latestRunAt ?? "").localeCompare(a.latestRunAt ?? ""));
}

export function computeOpportunities(
  runs: DashboardRunRow[],
  structuresByRun: Record<string, StructureAuditPayload | null | undefined>,
  limit = 12,
): OpportunityRow[] {
  const opportunities: OpportunityRow[] = [];
  for (const r of runs) {
    if (r.status !== "complete") continue;
    const audit = structuresByRun[r.id];
    const score = r.overallScore;
    const af = structureAnswerFirstStats(audit);
    const gaps = structureSchemaGapCount(audit);
    const reasons: string[] = [];
    let priority = 0;
    if (score != null && score < 55) {
      reasons.push(`Low AIO readiness (${Math.round(score)})`);
      priority += 100 - score;
    }
    if (af.total > 0 && af.pass < af.total) {
      reasons.push(`${af.total - af.pass} quer${af.total - af.pass === 1 ? "y" : "ies"} fail answer-first opening check`);
      priority += (af.total - af.pass) * 8;
    }
    if (gaps >= 3) {
      reasons.push(`${gaps} schema / markup gaps vs ontology`);
      priority += gaps * 3;
    }
    if (audit?.entityDensity?.missingFromPage?.length) {
      const n = audit.entityDensity.missingFromPage.length;
      reasons.push(`${n} competitor entity signal${n === 1 ? "" : "s"} missing on page`);
      priority += n * 5;
    }
    if (!reasons.length) continue;
    opportunities.push({
      runId: r.id,
      url: r.url,
      title: r.title,
      domain: r.domain || domainFromUrl(r.url),
      clientLabel: r.clientLabel,
      overallScore: score,
      reason: reasons.join(" · "),
      priority,
    });
  }
  return opportunities.sort((a, b) => b.priority - a.priority).slice(0, limit);
}

export function dashboardTableCsv(rows: OpportunityRow[]): string {
  const header = ["run_id", "client", "domain", "url", "score", "opportunity"];
  const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const lines = [
    header.join(","),
    ...rows.map((r) =>
      [
        esc(r.runId),
        esc(r.clientLabel ?? ""),
        esc(r.domain),
        esc(r.url),
        r.overallScore != null ? String(Math.round(r.overallScore)) : "",
        esc(r.reason),
      ].join(","),
    ),
  ];
  return lines.join("\n");
}