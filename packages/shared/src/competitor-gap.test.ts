import { describe, expect, it } from "vitest";
import { competitorContentGap } from "./competitor-gap.js";

describe("competitorContentGap", () => {
  it("finds triples and entities missing from your page", () => {
    const yours = [{ subject: "You Inc", predicate: "offers", object: "plumbing" }];
    const gap = competitorContentGap(yours, [
      {
        url: "https://rival.com",
        triples: [
          { subject: "Rival Co", predicate: "offers", object: "plumbing" },
          { subject: "Rival Co", predicate: "serves", object: "Example City" },
        ],
      },
    ]);
    expect(gap.missingTriples).toHaveLength(2);
    expect(gap.missingEntities.some((e) => e.entity === "Example City")).toBe(true);
    expect(gap.missingEntities.some((e) => e.entity === "Rival Co")).toBe(true);
  });
});
