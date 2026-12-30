import type { ScoreUrlsResponse, UrlIndexEntryRow } from "./types.js";

export const MOCK_URL_INDEX_ENTRIES: UrlIndexEntryRow[] = [
  {
    url: "https://www.demo.example.com/practice/personal-injury-attorney-riverside",
    title: "Riverside Personal Injury Attorney | Acme Demo Law",
    chunkCount: 14,
    status: "indexed",
    ingestPath: "fetch",
    indexedAt: "2026-10-11T12:00:00.000Z",
    error: null,
  },
  {
    url: "https://www.demo.example.com/about",
    title: "About Acme Demo Law",
    chunkCount: 6,
    status: "indexed",
    ingestPath: "rendered",
    indexedAt: "2026-10-10T18:30:00.000Z",
    error: null,
  },
];

export const MOCK_SCORE_URLS: ScoreUrlsResponse = {
  query: "riverside personal injury lawyer contingency fee",
  anchors: ["contingency", "$5000", "car accident"],
  anchorsAutoSuggested: false,
  driftWindow: 8,
  penalty: 0.4,
  results: [
    {
      url: MOCK_URL_INDEX_ENTRIES[0]!.url,
      chunkIndex: 3,
      vectorId: "mock_chunk_3",
      vectorScore: 0.82,
      drift: 6,
      finalScore: 0.82,
      status: "PASSED",
      missingAnchors: [],
      snippet:
        "We work on a contingency fee basis — you pay nothing unless we win. Typical car accident cases…",
      highlight: {
        before: "We work on a ",
        highlight: "contingency fee basis — you pay nothing unless we win. Typical car accident",
        after: " cases…",
      },
      maxsim: 0.71,
      rerank: 0.68,
      blendedScore: 0.79,
    },
    {
      url: MOCK_URL_INDEX_ENTRIES[0]!.url,
      chunkIndex: 7,
      vectorId: "mock_chunk_7",
      vectorScore: 0.74,
      drift: 11,
      finalScore: 0.296,
      status: "DEGRADED",
      missingAnchors: [],
      snippet: "Insurance adjusters may offer $5000 quickly after a crash…",
      maxsim: 0.55,
      rerank: 0.52,
      blendedScore: 0.41,
    },
  ],
  byUrl: [
    {
      url: MOCK_URL_INDEX_ENTRIES[0]!.url,
      bestFinalScore: 0.82,
      bestVectorScore: 0.82,
      passedCount: 1,
      chunkCount: 2,
      bestStatus: "PASSED",
    },
  ],
};
