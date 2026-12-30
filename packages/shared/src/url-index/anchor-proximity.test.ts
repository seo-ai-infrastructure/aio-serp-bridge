import { describe, expect, it } from "vitest";
import {
  computeAnchorProximity,
  tokenizeForAnchors,
} from "./anchor-proximity.js";

describe("tokenizeForAnchors", () => {
  it("keeps currency tokens", () => {
    expect(tokenizeForAnchors("Offered $5000 quickly")).toContain("$5000");
  });
});

describe("computeAnchorProximity", () => {
  const text =
    "Our denver car accident team works on a contingency fee. Insurance may offer $5000 after a crash.";

  it("passes when anchors fit in drift window", () => {
    const r = computeAnchorProximity(
      text,
      ["contingency", "car accident"],
      0.9,
      8,
      0.4,
    );
    expect(r.status).toBe("PASSED");
    expect(r.finalScore).toBeCloseTo(0.9);
    expect(r.drift).not.toBeNull();
    expect(r.drift!).toBeLessThanOrEqual(8);
  });

  it("degrades when drift exceeds window", () => {
    const r = computeAnchorProximity(
      text,
      ["denver", "$5000"],
      0.8,
      4,
      0.4,
    );
    expect(r.status).toBe("DEGRADED");
    expect(r.finalScore).toBeCloseTo(0.32);
  });

  it("missing when anchor absent", () => {
    const r = computeAnchorProximity(text, ["bankruptcy"], 0.7, 8, 0.4);
    expect(r.status).toBe("MISSING");
    expect(r.finalScore).toBe(0);
    expect(r.missingAnchors).toContain("bankruptcy");
  });
});
