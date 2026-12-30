import type { StructureAuditPayload } from "../aio-structure/types.js";

export type DashboardRunRow = {
  id: string;
  url: string;
  domain: string;
  title: string | null;
  overallScore: number | null;
  status: string;
  createdAt: string;
  clientLabel: string | null;
  queries: string[];
};

export type DashboardKpis = {
  totalRuns: number;
  completeRuns: number;
  avgAioReadinessScore: number | null;
  answerFirstPassRate: number | null;
  answerFirstPassCount: number;
  answerFirstTotal: number;
  schemaGapCount: number;
  rewritesReady: number;
  avgRewriteLift: number | null;
  creditsUsed: number;
};

export type ScoreTrendPoint = {
  date: string;
  avgScore: number;
  runCount: number;
};

export type ClientGroupSummary = {
  key: string;
  label: string;
  domain: string;
  runCount: number;
  avgScore: number | null;
  lowestScore: number | null;
  latestRunAt: string | null;
};

export type OpportunityRow = {
  runId: string;
  url: string;
  title: string | null;
  domain: string;
  clientLabel: string | null;
  overallScore: number | null;
  reason: string;
  priority: number;
};

export type UserReportBranding = {
  agencyName: string;
  logoUrl: string | null;
  primaryColor: string;
  accentColor: string;
  footerText: string | null;
};

export type RewriteReportRow = {
  id: string;
  query: string;
  original: string;
  rewritten: string;
  beforeComposite: number | null;
  afterComposite: number | null;
  delta: number | null;
  accepted: boolean;
};

export type CompetitorReportRow = {
  url: string;
  overallScore: number | null;
  status: string;
};

export type ClientReportPayload = {
  runId: string;
  generatedAt: string;
  branding: UserReportBranding;
  page: {
    url: string;
    title: string | null;
    domain: string;
    clientLabel: string | null;
  };
  executiveSummary: string[];
  overallScore: number | null;
  scoringVersion: string | null;
  queryResults: {
    query: string;
    score: number;
    bestPassageIdx: number;
  }[];
  competitors: CompetitorReportRow[];
  structure: StructureAuditPayload | null;
  schemaJsonLd: string | null;
  rewrites: RewriteReportRow[];
  prioritizedActions: { title: string; detail: string; impact: "high" | "medium" | "low" }[];
};