import { describe, expect, it } from "vitest";
import { agencyInitial, formatRewriteDelta } from "./report-display.js";

describe("report display helpers", () => {
  it("does not crash when agency name is missing", () => {
    expect(agencyInitial(null)).toBe("A");
    expect(agencyInitial("")).toBe("A");
    expect(agencyInitial("   ")).toBe("A");
    expect(agencyInitial("Summit")).toBe("S");
  });

  it("only prefixes a plus and gain tone when delta is positive", () => {
    expect(formatRewriteDelta(4.25)).toEqual({
      label: "+4.3 composite lift",
      tone: "gain",
    });
    expect(formatRewriteDelta(0)).toEqual({
      label: "0.0 composite lift",
      tone: "flat",
    });
    expect(formatRewriteDelta(-2.5)).toEqual({
      label: "-2.5 composite lift",
      tone: "loss",
    });
  });
});