import type { ScoreUrlsResponse } from "./types.js";

export function auditToJson(audit: {
  id: string;
  createdAt: string;
  query: string;
  anchors: string[];
  topK: number;
  driftWindow: number;
  penalty: number;
  model: string;
  indexedUrlCount: number;
  response: ScoreUrlsResponse;
}): string {
  return JSON.stringify(audit, null, 2);
}

export function auditResultsToCsv(response: ScoreUrlsResponse): string {
  const header =
    "url,chunk_index,vector_id,vector_score,drift,final_score,status,missing_anchors,snippet";
  const lines = response.results.map((r) => {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    return [
      esc(r.url),
      r.chunkIndex,
      esc(r.vectorId),
      r.vectorScore.toFixed(6),
      r.drift ?? "",
      r.finalScore.toFixed(6),
      r.status,
      esc(r.missingAnchors.join(";")),
      esc(r.snippet.replace(/\s+/g, " ").slice(0, 500)),
    ].join(",");
  });
  return [header, ...lines].join("\n");
}
