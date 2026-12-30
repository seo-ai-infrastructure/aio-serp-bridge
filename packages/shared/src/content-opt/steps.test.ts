import { describe, expect, it } from "vitest";
import { nextStep, stepIndex } from "./steps.js";

describe("content opt step orchestration", () => {
  it("orders pipeline steps", () => {
    expect(stepIndex("query_mining")).toBeLessThan(stepIndex("request_gen"));
    expect(nextStep("verification")).toBe("objective_score");
    expect(nextStep("complete")).toBeNull();
  });
});
