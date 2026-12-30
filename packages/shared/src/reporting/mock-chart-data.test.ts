import { describe, expect, it } from "vitest";
import {
  MOCK_CLIENT_REPORT,
  MOCK_DASHBOARD,
  MOCK_OVERVIEW,
  mockHeatmapMatrix,
} from "../mock.js";

describe("mock chart payloads", () => {
  it("dashboard mock has non-empty trend and distribution data", () => {
    expect(MOCK_DASHBOARD.trends.length).toBeGreaterThan(0);
    expect(MOCK_DASHBOARD.scoreDistribution.length).toBeGreaterThan(0);
    expect(MOCK_DASHBOARD.trends.every((p) => p.avgScore > 0)).toBe(true);
    expect(MOCK_DASHBOARD.scoreDistribution.some((s) => s > 0)).toBe(true);
  });

  it("dashboard mock has multiple opportunities and recent runs", () => {
    expect(MOCK_DASHBOARD.opportunities.length).toBeGreaterThan(1);
    expect(MOCK_DASHBOARD.recentRuns.length).toBeGreaterThanOrEqual(5);
    expect(MOCK_DASHBOARD.recentRuns.length).toBeLessThanOrEqual(MOCK_DASHBOARD.kpis.totalRuns);
  });

  it("client report mock has chart series data", () => {
    expect(MOCK_CLIENT_REPORT.queryResults.length).toBeGreaterThan(0);
    expect(MOCK_CLIENT_REPORT.competitors.some((c) => c.overallScore != null)).toBe(true);
    expect(MOCK_CLIENT_REPORT.rewrites.some((r) => r.beforeComposite != null && r.afterComposite != null)).toBe(
      true,
    );
    const lift = MOCK_CLIENT_REPORT.rewrites.filter(
      (r) => r.delta != null && r.beforeComposite != null && r.afterComposite != null,
    );
    expect(lift.length).toBeGreaterThan(0);
  });

  it("heatmap mock has cells for overview queries", () => {
    const matrix = mockHeatmapMatrix();
    expect(matrix.cells.length).toBeGreaterThan(0);
    expect(matrix.queries).toEqual(MOCK_OVERVIEW.queries);
  });
});