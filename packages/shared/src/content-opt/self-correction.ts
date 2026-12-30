import type { CriticEvaluation } from "./types.js";

export function preservationFailed(preservationCheck: string): boolean {
  return preservationCheck.toLowerCase().includes("fail");
}

/** Stop self-correction when critic score meets threshold and preservation did not fail. */
export function shouldStopSelfCorrection(
  evaluation: CriticEvaluation,
  scoreThreshold: number,
): boolean {
  return (
    evaluation.overall_geo_lift_score >= scoreThreshold &&
    !preservationFailed(evaluation.preservation_check)
  );
}
