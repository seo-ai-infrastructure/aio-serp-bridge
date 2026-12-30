import type { ContentOptJob, OptimizeResponse } from "./types.js";
import { mapJobToV1Status } from "./v1-status.js";

export function buildOptimizeResponse(job: ContentOptJob): OptimizeResponse {
  const v1 = mapJobToV1Status(job);
  const queries =
    job.artifacts.queryMining?.queries.map((q) => q.query) ?? job.config.queries ?? [];
  const verification = job.artifacts.verification;
  const attempts = job.artifacts.correctionAttempts ?? [];

  const evaluation_breakdown = attempts.length
    ? attempts.map((a) => ({
        attempt: a.evalAttempt,
        llm_lift_score: a.verification.overall_geo_lift_score,
        preservation_status: a.verification.preservation_check,
        objective_delta: a.objective.averageDelta,
        objective_revised_avg: a.objective.averageRevised,
        query_evaluations: a.verification.query_evaluations,
      }))
    : verification
      ? [
          {
            attempt: 1,
            llm_lift_score: verification.overall_geo_lift_score,
            preservation_status: verification.preservation_check,
            objective_delta: job.artifacts.objective?.averageDelta ?? 0,
            objective_revised_avg: job.artifacts.objective?.averageRevised ?? 0,
            query_evaluations: verification.query_evaluations,
          },
        ]
      : [];

  const legacyStatus =
    job.status === "complete"
      ? "completed"
      : job.status === "failed"
        ? "failed"
        : "running";

  return {
    job_id: job.id,
    status: job.v1Status ? v1 : legacyStatus,
    ingest_path: job.artifacts.ingestPath ?? null,
    optimized_markdown: job.artifacts.revisedMarkdown ?? null,
    metrics: {
      final_score: verification?.overall_geo_lift_score ?? null,
      preservation_status: verification?.preservation_check ?? null,
      total_correction_iterations: job.artifacts.totalCorrectionIterations ?? 0,
      target_queries_mined: queries.length,
    },
    evaluation_breakdown,
    error: job.error,
  };
}
