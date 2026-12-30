import type { ContentOptStep } from "./types.js";

export const CONTENT_OPT_STEP_ORDER: ContentOptStep[] = [
  "queued",
  "fetch",
  "query_mining",
  "request_gen",
  "dedup",
  "conflict",
  "blueprint",
  "revision",
  "verification",
  "objective_score",
  "complete",
];

export function stepIndex(step: ContentOptStep): number {
  return CONTENT_OPT_STEP_ORDER.indexOf(step);
}

export function nextStep(step: ContentOptStep): ContentOptStep | null {
  const i = stepIndex(step);
  if (i < 0 || i >= CONTENT_OPT_STEP_ORDER.length - 1) return null;
  return CONTENT_OPT_STEP_ORDER[i + 1]!;
}

export function stepLabel(step: ContentOptStep): string {
  const labels: Record<ContentOptStep, string> = {
    queued: "Queued",
    fetch: "Load source",
    query_mining: "Query mining",
    request_gen: "Request generation",
    dedup: "Dedup & filter",
    conflict: "Conflict resolution",
    blueprint: "Blueprint",
    revision: "Guided revision",
    verification: "Verification (critic)",
    objective_score: "Objective cross-check",
    complete: "Complete",
    failed: "Failed",
  };
  return labels[step] ?? step;
}
