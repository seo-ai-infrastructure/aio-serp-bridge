import {
  generateSupplementalJsonLd,
  inferBusinessType,
} from "../aio-structure/ontology/jsonld-generate.js";
import type { StructureAuditPayload } from "../aio-structure/types.js";
import type {
  ClientReportPayload,
  CompetitorReportRow,
  RewriteReportRow,
  UserReportBranding,
} from "./types.js";
import { structureAnswerFirstStats, structureSchemaGapCount } from "./dashboard-metrics.js";

export const DEFAULT_REPORT_BRANDING: UserReportBranding = {
  agencyName: "AIO Optimizer",
  logoUrl: null,
  primaryColor: "#6d4df6",
  accentColor: "#34d399",
  footerText: null,
};

export function buildExecutiveSummary(input: {
  overallScore: number | null;
  queryResults: { query: string; score: number }[];
  structure: StructureAuditPayload | null;
  rewriteCount: number;
  avgRewriteLift: number | null;
}): string[] {
  const lines: string[] = [];
  const score = input.overallScore;
  if (score != null) {
    if (score >= 75) {
      lines.push(
        `This page scores ${Math.round(score)} on AIO readiness — strong alignment for Google AI Overviews. Focus on keeping your business name and phone visible in the opening section so Google can cite you with a link.`,
      );
    } else if (score >= 55) {
      lines.push(
        `AIO readiness is ${Math.round(score)} — competitive but improvable. Structured facts and front-loaded answers will help Google surface your business name or phone in the AI Overview.`,
      );
    } else {
      lines.push(
        `AIO readiness is ${Math.round(score)} — the page is under-grounded for target queries. Prioritize answer-first openings and schema markup so your brand and phone can appear as linked citations.`,
      );
    }
  } else {
    lines.push("Analysis is still in progress or incomplete.");
  }

  const weakest = [...input.queryResults].sort((a, b) => a.score - b.score)[0];
  if (weakest && weakest.score < 65) {
    lines.push(
      `Weakest query: “${weakest.query}” (${Math.round(weakest.score)}). Lead with a direct answer in the first ~100 words for that intent.`,
    );
  }

  const af = structureAnswerFirstStats(input.structure);
  if (af.total > 0) {
    if (af.pass === af.total) {
      lines.push("All tracked queries pass the answer-first opening check — good signal for AI Overview snippets.");
    } else {
      lines.push(
        `${af.pass} of ${af.total} queries pass answer-first in the opening window. Move the best-matching passage higher or add a BLUF summary up top.`,
      );
    }
  }

  if (input.rewriteCount > 0) {
    const lift =
      input.avgRewriteLift != null
        ? ` (avg +${input.avgRewriteLift.toFixed(1)} composite lift)`
        : "";
    lines.push(`${input.rewriteCount} AI rewrite suggestion${input.rewriteCount === 1 ? "" : "s"} ready to paste${lift}.`);
  }

  const gaps = structureSchemaGapCount(input.structure);
  if (gaps > 0) {
    lines.push(
      `${gaps} schema or ontology gap${gaps === 1 ? "" : "s"} detected — adding JSON-LD below closes the loop for Knowledge Graph-style facts.`,
    );
  }

  return lines;
}

export function buildPrioritizedActions(input: {
  structure: StructureAuditPayload | null;
  queryResults: { query: string; score: number }[];
  rewrites: RewriteReportRow[];
}): ClientReportPayload["prioritizedActions"] {
  const actions: ClientReportPayload["prioritizedActions"] = [];
  const af = structureAnswerFirstStats(input.structure);
  if (af.total > 0 && af.pass < af.total) {
    actions.push({
      title: "Add answer-first openings (BLUF)",
      detail:
        "Place a one- to two-sentence direct answer at the top of the page for each failing query. Include business name, service area, and phone where relevant.",
      impact: "high",
    });
  }
  const weakQueries = input.queryResults.filter((q) => q.score < 60);
  if (weakQueries.length) {
    actions.push({
      title: `Strengthen ${weakQueries.length} low-scoring quer${weakQueries.length === 1 ? "y" : "ies"}`,
      detail: weakQueries.map((q) => `“${q.query}” (${Math.round(q.score)})`).join(", "),
      impact: "high",
    });
  }
  const missing = input.structure?.entityDensity?.missingFromPage ?? [];
  if (missing.length) {
    actions.push({
      title: "Add competitor entity signals",
      detail: missing
        .slice(0, 5)
        .map((m) => m.name)
        .join(", "),
      impact: "medium",
    });
  }
  const markupGaps = input.structure?.facts?.ontology?.markupDiff?.textNotInMarkup ?? [];
  if (markupGaps.length) {
    actions.push({
      title: "Publish JSON-LD for facts already on the page",
      detail: `${markupGaps.length} fact${markupGaps.length === 1 ? "" : "s"} appear in copy but not in structured data.`,
      impact: "high",
    });
  }
  const topRewrite = [...input.rewrites].sort((a, b) => (b.delta ?? 0) - (a.delta ?? 0))[0];
  if (topRewrite && (topRewrite.delta ?? 0) > 3) {
    actions.push({
      title: "Apply top rewrite suggestion",
      detail: `For “${topRewrite.query}”, replacing the weak lead could lift grounding by +${(topRewrite.delta ?? 0).toFixed(1)} points.`,
      impact: "medium",
    });
  }
  if (!actions.length) {
    actions.push({
      title: "Maintain momentum",
      detail: "Re-run monthly and monitor AI Overview citations for business name and phone links.",
      impact: "low",
    });
  }
  return actions.slice(0, 8);
}

export function schemaJsonLdForReport(structure: StructureAuditPayload | null): string | null {
  if (!structure?.facts?.ontology) return null;
  try {
    const facts = structure.facts.ontology.facts ?? [];
    const brand =
      structure.entityDensity?.entities?.find((e) => e.category === "brand")?.name ??
      facts[0]?.subjectLabel ??
      "Business";
    const bizType = inferBusinessType(facts);
    const diff = structure.facts.ontology.markupDiff ?? {
      textNotInMarkup: [],
      markupNotInText: [],
      aligned: [],
    };
    return generateSupplementalJsonLd(brand, bizType, diff, null);
  } catch {
    return null;
  }
}

export function buildClientReportPayload(input: {
  runId: string;
  url: string;
  title: string | null;
  domain: string;
  clientLabel: string | null;
  overallScore: number | null;
  scoringVersion: string | null;
  queryResults: { query: string; score: number; bestPassageIdx: number }[];
  competitors: CompetitorReportRow[];
  structure: StructureAuditPayload | null;
  schemaFromKv: unknown | null;
  rewrites: RewriteReportRow[];
  branding: UserReportBranding;
}): ClientReportPayload {
  const lifts = input.rewrites
    .map((r) => r.delta)
    .filter((d): d is number => typeof d === "number" && d > 0);
  const avgRewriteLift =
    lifts.length > 0 ? Math.round((lifts.reduce((a, b) => a + b, 0) / lifts.length) * 10) / 10 : null;

  const schemaJsonLd =
    schemaJsonLdForReport(input.structure) ??
    (input.schemaFromKv ? JSON.stringify(input.schemaFromKv, null, 2) : null);

  return {
    runId: input.runId,
    generatedAt: new Date().toISOString(),
    branding: input.branding,
    page: {
      url: input.url,
      title: input.title,
      domain: input.domain,
      clientLabel: input.clientLabel,
    },
    executiveSummary: buildExecutiveSummary({
      overallScore: input.overallScore,
      queryResults: input.queryResults,
      structure: input.structure,
      rewriteCount: input.rewrites.length,
      avgRewriteLift,
    }),
    overallScore: input.overallScore,
    scoringVersion: input.scoringVersion,
    queryResults: input.queryResults,
    competitors: input.competitors,
    structure: input.structure,
    schemaJsonLd,
    rewrites: input.rewrites,
    prioritizedActions: buildPrioritizedActions({
      structure: input.structure,
      queryResults: input.queryResults,
      rewrites: input.rewrites,
    }),
  };
}