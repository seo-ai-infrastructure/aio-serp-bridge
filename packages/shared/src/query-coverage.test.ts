import { describe, expect, it } from "vitest";
import { buildQueryCoverage, queryCoverageBand } from "./query-coverage.js";

describe("queryCoverageBand", () => {
  it("classifies scores", () => {
    expect(queryCoverageBand(60)).toBe("strong");
    expect(queryCoverageBand(40)).toBe("weak");
    expect(queryCoverageBand(10)).toBe("missing");
  });
});

describe("buildQueryCoverage", () => {
  it("sorts by ascending score by default", () => {
    const rows = buildQueryCoverage(
      ["a", "b", "c"],
      { a: 70, b: 20, c: 45 },
      {
        a: { idx: 0, score: 80 },
        b: { idx: 2, score: 25 },
      },
    );
    expect(rows.map((r) => r.query)).toEqual(["b", "c", "a"]);
    expect(rows[0]!.band).toBe("missing");
  });
});
