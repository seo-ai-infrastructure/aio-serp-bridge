export const TRACE_STAGE_MINED = "01_mined_queries";
export const TRACE_STAGE_RAW_SUGGESTIONS = "02_raw_suggestions";
export const TRACE_STAGE_RESOLVED = "03_resolved_instructions";
export const TRACE_STAGE_STRUCTURAL_BLUEPRINT = "04_structural_blueprint";
export const TRACE_STAGE_EVALUATION = "05_evaluation_attempt";
export const TRACE_STAGE_CORRECTIVE_BLUEPRINT = "06_corrective_blueprint_attempt";

export function evaluationStageName(attempt: number): string {
  return `${TRACE_STAGE_EVALUATION}_${attempt}`;
}

export function correctiveStageName(attempt: number): string {
  return `${TRACE_STAGE_CORRECTIVE_BLUEPRINT}_${attempt}`;
}
