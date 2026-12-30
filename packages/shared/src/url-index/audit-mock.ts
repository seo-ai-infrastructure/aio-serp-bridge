import { MOCK_SCORE_URLS } from "./mock.js";
import type { ScoreUrlsAuditRow } from "./audit-types.js";

export const MOCK_SCORE_AUDIT_ID = "audit_mock_demo_1";

export const MOCK_SCORE_AUDITS: ScoreUrlsAuditRow[] = [
  {
    id: MOCK_SCORE_AUDIT_ID,
    createdAt: "2026-10-11T20:00:00.000Z",
    query: MOCK_SCORE_URLS.query,
    anchors: MOCK_SCORE_URLS.anchors,
    topK: 15,
    driftWindow: 8,
    penalty: 0.4,
    model: "@cf/baai/bge-m3",
    indexedUrlCount: 2,
    blendMaxSim: true,
    response: MOCK_SCORE_URLS,
    chunks: MOCK_SCORE_URLS.results.map((r) => ({
      id: r.vectorId,
      url: r.url,
      chunkIndex: r.chunkIndex,
      vectorScore: r.vectorScore,
      text: r.snippet,
      maxsim: r.maxsim ?? null,
      rerank: r.rerank ?? null,
      blendMaxSim: true,
    })),
  },
];
