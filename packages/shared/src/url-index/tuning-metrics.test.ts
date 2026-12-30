import { describe, expect, it } from "vitest";
import { ndcgAtK, precisionAtK } from "./tuning-metrics.js";

describe("ndcgAtK", () => {
  it("returns 1 when all top results are relevant", () => {
    const ranked = ["a", "b", "c"];
    const rel = new Set(["a", "b", "c"]);
    expect(ndcgAtK(ranked, rel, 3)).toBeCloseTo(1, 5);
  });

  it("returns 0 when no relevant in top k", () => {
    expect(ndcgAtK(["x", "y"], new Set(["a"]), 2)).toBe(0);
  });
});

describe("precisionAtK", () => {
  it("computes hits over k", () => {
    const ranked = ["a", "x", "b", "y"];
    const rel = new Set(["a", "b"]);
    expect(precisionAtK(ranked, rel, 4)).toBe(0.5);
  });
});
