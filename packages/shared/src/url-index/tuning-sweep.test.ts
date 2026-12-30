import { describe, expect, it } from "vitest";
import {
  hasEnoughLabels,
  rescoreChunks,
  sweepDriftPenalty,
} from "./tuning-sweep.js";

const chunks = [
  {
    id: "c1",
    url: "https://a.example",
    chunkIndex: 0,
    vectorScore: 0.9,
    text: "contingency fee car accident riverside lawyer",
    blendMaxSim: false,
  },
  {
    id: "c2",
    url: "https://b.example",
    chunkIndex: 0,
    vectorScore: 0.85,
    text: "unrelated marketing fluff only",
    blendMaxSim: false,
  },
];

describe("rescoreChunks", () => {
  it("changes final score when penalty applies to wide drift", () => {
    const anchors = ["contingency", "car accident"];
    const tight = rescoreChunks(chunks, anchors, 20, 0.4);
    const c1tight = tight.find((c) => c.id === "c1")!;
    expect(c1tight.status).toBe("PASSED");

    const missing = rescoreChunks(chunks, ["bankruptcy"], 8, 0.4);
    expect(missing.find((c) => c.id === "c1")!.finalScore).toBe(0);
  });
});

describe("sweepDriftPenalty", () => {
  it("returns grid and best point", () => {
    const { grid, best, defaultPoint } = sweepDriftPenalty({
      chunks,
      anchors: ["contingency"],
      relevantIds: new Set(["c1"]),
      k: 2,
      driftWindows: [8, 12],
      penalties: [0.4, 0.8],
    });
    expect(grid.length).toBe(4);
    expect(best).not.toBeNull();
    expect(defaultPoint.driftWindow).toBe(8);
  });
});

describe("hasEnoughLabels", () => {
  it("requires minimum labels", () => {
    expect(hasEnoughLabels(1, 2)).toBe(true);
    expect(hasEnoughLabels(0, 3)).toBe(false);
    expect(hasEnoughLabels(1, 1)).toBe(false);
  });
});
