export type ContentOptStep =
  | "queued"
  | "fetch"
  | "query_mining"
  | "request_gen"
  | "dedup"
  | "conflict"
  | "blueprint"
  | "revision"
  | "verification"
  | "objective_score"
  | "complete"
  | "failed";

export type ContentOptV1Status = "QUEUED" | "PROCESSING" | "SUCCESS" | "FAILED";

export interface ContentOptSourceInput {
  url?: string;
  pageId?: string;
  markdownText?: string;
  htmlFallback?: string;
  sourceRunId?: string;
  forceRender?: boolean;
}

export interface ContentOptConfig {
  numQueries: number;
  suggestionsNum: number;
  model?: string;
  concurrency: number;
  /** User-edited or imported queries; skips mining when non-empty */
  queries?: string[];
  /** Opt-in self-correction loop after critic evaluation */
  selfCorrectionEnabled?: boolean;
  scoreThreshold?: number;
  maxAttempts?: number;
  /** Deferred URL ingest + source resolution (async jobs) */
  sourceInput?: ContentOptSourceInput;
}

export interface CorrectionAttemptRecord {
  evalAttempt: number;
  revisedMarkdown: string;
  verification: CriticEvaluation;
  objective: ObjectiveCrossCheck;
  correctiveBlueprint?: { revision_blueprint: BlueprintSection[] };
}

export interface ContentOptTraceRow {
  id: string;
  jobId: string;
  stage: string;
  attempt: number;
  timestamp: string;
  data: unknown;
  model: string;
  latencyMs: number | null;
  promptTokens: number | null;
  completionTokens: number | null;
}

export interface OptimizeResponse {
  job_id: string;
  status: ContentOptV1Status | "running" | "completed" | "failed";
  check_status_url?: string;
  ingest_path?: string | null;
  optimized_markdown: string | null;
  metrics: {
    final_score: number | null;
    preservation_status: string | null;
    total_correction_iterations: number;
    target_queries_mined: number;
  };
  evaluation_breakdown: {
    attempt: number;
    llm_lift_score: number;
    preservation_status: string;
    objective_delta: number;
    objective_revised_avg: number;
    query_evaluations: CriticEvaluation["query_evaluations"];
  }[];
  error: string | null;
}

export interface MinedQuery {
  query: string;
  probability: number;
}

export interface RawSuggestion {
  excerpt: string;
  suggestion: string;
  necessity: number;
}

export interface RequestGenByQuery {
  query: string;
  suggestions: RawSuggestion[];
}

export interface DedupedSuggestion {
  id: string;
  topic: string;
  excerpt: string;
  suggestion: string;
  necessity: number;
}

export interface ResolvedInstruction {
  id: string;
  excerpt: string;
  suggestion: string;
}

export interface BlueprintSection {
  section_name: string;
  target_location: string;
  modification_intent: string;
  directives: string[];
  format_note?: string;
}

export interface CriticEvaluation {
  overall_geo_lift_score: number;
  preservation_check: string;
  query_evaluations: {
    query: string;
    intent_satisfaction_score: number;
    critique: string;
  }[];
}

export interface ObjectiveQueryScore {
  query: string;
  originalComposite: number;
  revisedComposite: number;
  delta: number;
}

export interface ObjectiveCrossCheck {
  averageOriginal: number;
  averageRevised: number;
  averageDelta: number;
  perQuery: ObjectiveQueryScore[];
}

export interface ContentOptArtifacts {
  sourceText?: string;
  sourceLabel?: string;
  ingestPath?: string | null;
  queryMining?: { queries: MinedQuery[] };
  requestGen?: RequestGenByQuery[];
  dedup?: {
    kept: DedupedSuggestion[];
    droppedBelowNecessity?: DedupedSuggestion[];
    note?: string;
  };
  conflict?: ResolvedInstruction[];
  blueprint?: { revision_blueprint: BlueprintSection[] };
  revisedMarkdown?: string;
  verification?: CriticEvaluation;
  objective?: ObjectiveCrossCheck;
  correctionAttempts?: CorrectionAttemptRecord[];
  totalCorrectionIterations?: number;
  /** Critic finished; objective scoring runs on the next queue segment. */
  pendingObjectiveEval?: {
    evalAttempt: number;
    verification: CriticEvaluation;
  };
  /** Corrective blueprint ready; revision runs on the next queue segment. */
  pendingCorrectiveRevision?: {
    evalAttempt: number;
    correctiveBlueprint: { revision_blueprint: BlueprintSection[] };
    verification: CriticEvaluation;
    objective: ObjectiveCrossCheck;
  };
  /** Queue invocations processed (loop guard). */
  queueSegmentsRun?: number;
  /** Consecutive segments with no progress fingerprint change. */
  segmentStallCount?: number;
}

export interface ContentOptJob {
  id: string;
  status: ContentOptStep;
  v1Status?: ContentOptV1Status;
  stage: string;
  url: string | null;
  sourceRunId: string | null;
  config: ContentOptConfig;
  model: string;
  error: string | null;
  createdAt: string;
  completedAt: string | null;
  artifacts: ContentOptArtifacts;
}

export interface ContentOptHistoryRow {
  id: string;
  url: string | null;
  status: ContentOptStep;
  createdAt: string;
  overallLift?: number | null;
}
