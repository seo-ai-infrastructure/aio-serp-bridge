import type { ScoreUrlsResponse } from "./types.js";
import type { SweepChunkRecord } from "./tuning-sweep.js";

export interface ScoreUrlsAuditRow {
  id: string;
  createdAt: string;
  query: string;
  anchors: string[];
  topK: number;
  driftWindow: number;
  penalty: number;
  model: string;
  indexedUrlCount: number;
  blendMaxSim: boolean;
  response: ScoreUrlsResponse;
  chunks: SweepChunkRecord[];
}

export type TuningLabel = "positive" | "negative";

export interface TuningLabelRow {
  id: string;
  auditId: string;
  url: string;
  chunkIndex: number | null;
  vectorId: string | null;
  label: TuningLabel;
  source: string;
  createdAt: string;
}

export interface UrlIndexProjectConfig {
  driftWindow: number;
  penalty: number;
  updatedAt: string;
}
