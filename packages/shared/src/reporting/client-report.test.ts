import { describe, expect, it } from "vitest";
import { buildClientReportPayload, buildPrioritizedActions } from "./client-report.js";
import { MOCK_STRUCTURE_AUDIT } from "../mock.js";
import { DEFAULT_REPORT_BRANDING } from "./client-report.js";

describe("client report", () => {
  it("builds executive summary and actions", () => {
    const payload = buildClientReportPayload({
      runId: "run1",
      url: "https://example.com",
      title: "Demo",
      domain: "example.com",
      clientLabel: "Demo Client",
      overallScore: 58,
      scoringVersion: "v2",
      queryResults: [
        { query: "plumber near me", score: 45, bestPassageIdx: 2 },
        { query: "emergency plumber", score: 72, bestPassageIdx: 0 },
      ],
      competitors: [{ url: "https://rival.com", overallScore: 81, status: "complete" }],
      structure: MOCK_STRUCTURE_AUDIT,
      schemaFromKv: null,
      rewrites: [
        {
          id: "rw1",
          query: "plumber near me",
          original: "We are proud to serve.",
          rewritten: "Acme Plumbing offers 24/7 emergency service in Riverside — call (951) 555-0199.",
          beforeComposite: 40,
          afterComposite: 68,
          delta: 28,
          accepted: false,
        },
      ],
      branding: DEFAULT_REPORT_BRANDING,
    });
    expect(payload.executiveSummary.length).toBeGreaterThan(0);
    expect(payload.prioritizedActions.some((a) => a.impact === "high")).toBe(true);
    expect(payload.schemaJsonLd).toBeTruthy();
  });

  it("returns maintain action when nothing critical", () => {
    const actions = buildPrioritizedActions({
      structure: null,
      queryResults: [{ query: "x", score: 88 }],
      rewrites: [],
    });
    expect(actions[0]?.title).toMatch(/Maintain/);
  });
});