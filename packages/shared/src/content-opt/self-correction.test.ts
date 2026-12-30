import { describe, expect, it } from "vitest";
import { preservationFailed, shouldStopSelfCorrection } from "./self-correction.js";

describe("shouldStopSelfCorrection", () => {
  it("stops at threshold with pass preservation", () => {
    expect(
      shouldStopSelfCorrection(
        {
          overall_geo_lift_score: 90,
          preservation_check: "Pass - ok",
          query_evaluations: [],
        },
        88,
      ),
    ).toBe(true);
  });

  it("continues when preservation fails", () => {
    expect(
      shouldStopSelfCorrection(
        {
          overall_geo_lift_score: 95,
          preservation_check: "Fail - dropped section",
          query_evaluations: [],
        },
        88,
      ),
    ).toBe(false);
  });

  it("continues when score below threshold", () => {
    expect(
      shouldStopSelfCorrection(
        {
          overall_geo_lift_score: 70,
          preservation_check: "Pass",
          query_evaluations: [],
        },
        88,
      ),
    ).toBe(false);
  });
});

describe("preservationFailed", () => {
  it("detects fail substring", () => {
    expect(preservationFailed("Fail - reason")).toBe(true);
  });
});
