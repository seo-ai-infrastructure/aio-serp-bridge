import { describe, expect, it } from "vitest";
import {
  computeDashboardKpis,
  computeOpportunities,
  computeScoreTrends,
  structureAnswerFirstStats,
} from "./dashboard-metrics.js";
import type { DashboardRunRow } from "./types.js";
import { MOCK_STRUCTURE_AUDIT } from "../mock.js";

const baseRun = (overrides: Partial<DashboardRunRow>): DashboardRunRow => ({
  id: "r1",
  url: "https://www.acme.com/plumber",
  domain: "acme.com",
  title: "Acme Plumbing",
  overallScore: 62,
  status: "complete",
  createdAt: "2025-12-01T12:00:00.000Z",
  clientLabel: null,
  queries: ["emergency plumber"],
  ...overrides,
});

describe("dashboard metrics", () => {
  it("aggregates KPIs from runs, structure, and rewrites", () => {
    const runs = [
      baseRun({ id: "r1", overallScore: 60 }),
      baseRun({ id: "r2", overallScore: 80 }),
    ];
    const kpis = computeDashboardKpis({
      runs,
      structuresByRun: {
        r1: MOCK_STRUCTURE_AUDIT,
        r2: {
          ...MOCK_STRUCTURE_AUDIT,
          answerFirst: [{ ...MOCK_STRUCTURE_AUDIT.answerFirst[0]!, pass: true }],
        },
      },
      rewrites: [
        { runId: "r1", delta: 5.2, afterComposite: 70 },
        { runId: "r1", delta: -1, afterComposite: 50 },
      ],
      creditsUsed: 42,
    });
    expect(kpis.avgAioReadinessScore).toBe(70);
    expect(kpis.answerFirstPassCount).toBe(1);
    expect(kpis.rewritesReady).toBe(1);
    expect(kpis.creditsUsed).toBe(42);
  });

  it("builds score trends by day", () => {
    const trends = computeScoreTrends([
      baseRun({ createdAt: "2025-12-01T10:00:00Z", overallScore: 50 }),
      baseRun({ id: "r2", createdAt: "2025-12-01T15:00:00Z", overallScore: 70 }),
      baseRun({ id: "r3", createdAt: "2025-12-02T10:00:00Z", overallScore: 80 }),
    ]);
    expect(trends).toHaveLength(2);
    expect(trends[0]!.avgScore).toBe(60);
    expect(trends[1]!.runCount).toBe(1);
  });

  it("ranks opportunities by severity", () => {
    const runs = [
      baseRun({ id: "low", overallScore: 40 }),
      baseRun({ id: "ok", overallScore: 78 }),
    ];
    const opps = computeOpportunities(runs, { low: MOCK_STRUCTURE_AUDIT, ok: null });
    expect(opps[0]!.runId).toBe("low");
    expect(structureAnswerFirstStats(MOCK_STRUCTURE_AUDIT).pass).toBe(0);
  });
});