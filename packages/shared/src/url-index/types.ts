import type { AnchorProximityStatus } from "./anchor-proximity.js";

export interface UrlIndexJobResponse {
  job_id: string;
  status: "QUEUED" | "PROCESSING" | "SUCCESS" | "FAILED";
  check_status_url: string;
  urls_total: number;
}

export interface UrlIndexEntryRow {
  url: string;
  title: string | null;
  chunkCount: number;
  status: string;
  ingestPath: string | null;
  indexedAt: string | null;
  error: string | null;
}

export interface ScoreUrlsRequest {
  query: string;
  anchors?: string[];
  topK?: number;
  driftWindow?: number;
  penalty?: number;
  blendMaxSim?: boolean;
}

export interface ScoreUrlsResultRow {
  url: string;
  chunkIndex: number;
  vectorId: string;
  vectorScore: number;
  drift: number | null;
  finalScore: number;
  status: AnchorProximityStatus;
  missingAnchors: string[];
  snippet: string;
  highlight?: { before: string; highlight: string; after: string };
  maxsim?: number | null;
  rerank?: number | null;
  blendedScore?: number | null;
}

export interface ScoreUrlsUrlAggregate {
  url: string;
  bestFinalScore: number;
  bestVectorScore: number;
  passedCount: number;
  chunkCount: number;
  bestStatus: AnchorProximityStatus;
}

export interface ScoreUrlsResponse {
  query: string;
  anchors: string[];
  anchorsAutoSuggested: boolean;
  driftWindow: number;
  penalty: number;
  results: ScoreUrlsResultRow[];
  byUrl: ScoreUrlsUrlAggregate[];
}
