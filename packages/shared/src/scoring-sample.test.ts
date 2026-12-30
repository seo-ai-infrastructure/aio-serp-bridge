import { describe, expect, it } from "vitest";
import {
  DEFAULT_SCORING_CONFIG,
  compositeScoreFromRaw,
  pageQueryScoreRollup,
} from "./scoring.js";

/**
 * Two illustrative pages (before/after rewrites) showing how v2 absolute bounds
 * shift passage composites relative to tight pooled min-max on a small page.
 */
describe("sample page score shifts (v2 absolute vs pooled)", () => {
  const makePageScore = (
    passages: Array<{ cos: number; maxsim: number; rerank: number }>,
    mode: "pooled-minmax" | "absolute",
  ) => {
    const pool = {
      cosine: passages.map((p) => p.cos),
      maxsim: passages.map((p) => p.maxsim),
    };
    const composites = passages.map((p) =>
      compositeScoreFromRaw(p.cos, p.maxsim, p.rerank, pool, {
        ...DEFAULT_SCORING_CONFIG,
        normalizationMode: mode,
      }),
    );
    return pageQueryScoreRollup(composites, DEFAULT_SCORING_CONFIG);
  };

  it("page A — legal services (low raw spread)", () => {
    const before = [
      { cos: 0.52, maxsim: 0.48, rerank: 0.55 },
      { cos: 0.54, maxsim: 0.5, rerank: 0.58 },
      { cos: 0.51, maxsim: 0.47, rerank: 0.52 },
    ];
    const after = [
      { cos: 0.58, maxsim: 0.55, rerank: 0.62 },
      { cos: 0.56, maxsim: 0.53, rerank: 0.6 },
      { cos: 0.55, maxsim: 0.52, rerank: 0.59 },
    ];
    const pooledBefore = makePageScore(before, "pooled-minmax");
    const pooledAfter = makePageScore(after, "pooled-minmax");
    const absBefore = makePageScore(before, "absolute");
    const absAfter = makePageScore(after, "absolute");

    expect(pooledAfter).toBeGreaterThan(pooledBefore);
    expect(absAfter).toBeGreaterThan(absBefore);
    // Absolute bounds compress tight pools; uplift magnitude differs from pooled.
    expect(Math.abs(absAfter - absBefore)).not.toBeCloseTo(
      Math.abs(pooledAfter - pooledBefore),
      0,
    );
  });

  it("page B — home services (wider raw spread)", () => {
    const before = [
      { cos: 0.38, maxsim: 0.4, rerank: 0.45 },
      { cos: 0.62, maxsim: 0.58, rerank: 0.5 },
      { cos: 0.44, maxsim: 0.42, rerank: 0.48 },
    ];
    const after = [
      { cos: 0.45, maxsim: 0.48, rerank: 0.55 },
      { cos: 0.68, maxsim: 0.64, rerank: 0.62 },
      { cos: 0.5, maxsim: 0.52, rerank: 0.58 },
    ];
    const pooledBefore = makePageScore(before, "pooled-minmax");
    const pooledAfter = makePageScore(after, "pooled-minmax");
    const absBefore = makePageScore(before, "absolute");
    const absAfter = makePageScore(after, "absolute");

    expect(pooledAfter).toBeGreaterThan(pooledBefore);
    expect(absAfter).toBeGreaterThan(absBefore);
    expect(absAfter - absBefore).toBeGreaterThan(pooledAfter - pooledBefore - 5);
  });
});