import { computeAnchorProximity } from "./anchor-proximity.js";
import type { AnchorProximityStatus } from "./anchor-proximity.js";
import {
  ndcgAtK,
  pickBestGridPoint,
  precisionAtK,
  type TuningGridPoint,
} from "./tuning-metrics.js";

export interface SweepChunkRecord {
  id: string;
  url: string;
  chunkIndex: number;
  vectorScore: number;
  text: string;
  maxsim?: number | null;
  rerank?: number | null;
  blendMaxSim?: boolean;
}

export interface RescoredChunk {
  id: string;
  url: string;
  chunkIndex: number;
  vectorScore: number;
  drift: number | null;
  status: AnchorProximityStatus;
  finalScore: number;
}

export function rescoreChunks(
  chunks: SweepChunkRecord[],
  anchors: string[],
  driftWindow: number,
  penalty: number,
): RescoredChunk[] {
  return chunks.map((c) => {
    const prox = computeAnchorProximity(
      c.text,
      anchors,
      c.vectorScore,
      driftWindow,
      penalty,
    );
    let finalScore = prox.finalScore;
    if (c.blendMaxSim && c.maxsim != null && c.rerank != null) {
      finalScore = 0.5 * prox.finalScore + 0.25 * c.maxsim + 0.25 * c.rerank;
    }
    return {
      id: c.id,
      url: c.url,
      chunkIndex: c.chunkIndex,
      vectorScore: c.vectorScore,
      drift: prox.drift,
      status: prox.status,
      finalScore,
    };
  });
}

export function rankChunkIdsByScore(scored: RescoredChunk[]): string[] {
  return [...scored]
    .sort((a, b) => b.finalScore - a.finalScore)
    .map((c) => c.id);
}

export function sweepDriftPenalty(input: {
  chunks: SweepChunkRecord[];
  anchors: string[];
  relevantIds: Set<string>;
  k?: number;
  driftWindows?: number[];
  penalties?: number[];
}): {
  grid: TuningGridPoint[];
  best: TuningGridPoint | null;
  defaultPoint: TuningGridPoint;
} {
  const k = input.k ?? 10;
  const driftWindows =
    input.driftWindows ?? [4, 5, 6, 7, 8, 9, 10, 12, 14, 16];
  const penalties =
    input.penalties ??
    [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0];

  const grid: TuningGridPoint[] = [];
  for (const driftWindow of driftWindows) {
    for (const penalty of penalties) {
      const scored = rescoreChunks(
        input.chunks,
        input.anchors,
        driftWindow,
        penalty,
      );
      const ranked = rankChunkIdsByScore(scored);
      grid.push({
        driftWindow,
        penalty,
        ndcg: ndcgAtK(ranked, input.relevantIds, k),
        precision: precisionAtK(ranked, input.relevantIds, k),
      });
    }
  }

  const defaultScored = rescoreChunks(input.chunks, input.anchors, 8, 0.4);
  const defaultRanked = rankChunkIdsByScore(defaultScored);
  const defaultPoint: TuningGridPoint = {
    driftWindow: 8,
    penalty: 0.4,
    ndcg: ndcgAtK(defaultRanked, input.relevantIds, k),
    precision: precisionAtK(defaultRanked, input.relevantIds, k),
  };

  return { grid, best: pickBestGridPoint(grid), defaultPoint };
}

/** Minimum labels to recommend calibration (at least 1 positive and 2 total). */
export function hasEnoughLabels(relevantCount: number, totalLabels: number): boolean {
  return totalLabels >= 2 && relevantCount >= 1;
}
