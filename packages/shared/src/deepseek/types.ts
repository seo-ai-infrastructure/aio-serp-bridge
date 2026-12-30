export type DeepSeekRunStatus = "queued" | "searching" | "citations" | "eeat" | "complete" | "failed";

export interface DeepSeekSearchResultRow {
  position: number;
  title: string;
  url: string;
  hostname: string;
  snippet: string;
  rerankScore: number;
  authority: number;
  date: string | null;
  siteName: string | null;
  matchedDomain: string | null;
}

export interface DomainVisibilityMetrics {
  domain: string;
  appearances: number;
  bestPosition: number | null;
  top1: number;
  top3: number;
  top10: number;
  avgRerank: number | null;
  avgAuthority: number | null;
  shareOfVoice: number;
}

export interface QueryVisibilitySnapshot {
  query: string;
  byDomain: Record<string, DomainVisibilityMetrics>;
  clientNullDates: number;
  freshnessBuckets: { d30: number; d90: number; d365: number; older: number; unknown: number };
  droppedUrlsAfterFilter: string[];
}

export interface DeepSeekRunSummary {
  queryCount: number;
  domains: string[];
  visibility: Record<string, Omit<DomainVisibilityMetrics, "domain"> & { domain: string }>;
  citationShare: Record<string, number>;
  avgCitationShareClient: number;
  freshness: {
    clientNullDates: number;
    buckets: { d30: number; d90: number; d365: number; older: number; unknown: number };
  };
  eeatAvailable: boolean;
  configured: boolean;
  disclaimer: string;
}

export interface EeatRubricScores {
  experience: { score: number; reason: string };
  expertise: { score: number; reason: string };
  authorCredentials: { score: number; reason: string };
  sourcing: { score: number; reason: string };
  trustSignals: { score: number; reason: string };
  aiFiller: { score: number; reason: string };
  overall: number;
  claimDensityPer100Words: number;
  modelJudgedDisclaimer: string;
}