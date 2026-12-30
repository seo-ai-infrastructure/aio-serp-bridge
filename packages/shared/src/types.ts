export type RunStatus =
  | "queued"
  | "fetching"
  | "passages"
  | "triples"
  | "kg"
  | "scoring"
  | "filler"
  | "rewrites"
  | "rescoring"
  | "complete"
  | "failed";

export type KgMatchStatus = "matched" | "ambiguous" | "none";

export interface RunOverview {
  id: string;
  pageId: string;
  url: string;
  title: string;
  status: RunStatus;
  stage?: string;
  overallScore: number | null;
  queries: string[];
  queryScores: Record<string, number>;
  bestPassageByQuery: Record<string, { passageId: string; idx: number; score: number }>;
  fillerCount: number;
  tripleCount: number;
  createdAt: string;
  error?: string;
  scoringVersion?: string | null;
  scoringVersionDescriptor?: string | null;
}

export interface PassageScore {
  passageId: string;
  idx: number;
  headingPath: string;
  text: string;
  wordCount: number;
  query: string;
  cosine: number;
  maxsim: number;
  rerank: number;
  composite: number;
}

export interface SentenceRow {
  id: string;
  passageId: string;
  idx: number;
  text: string;
  fillerScore: number;
  isFiller: boolean;
}

export interface TripleRow {
  id: string;
  runId: string;
  passageId: string;
  subject: string;
  predicate: string;
  object: string;
  confidence: number;
  kgId: string | null;
  kgName: string | null;
  kgScore: number | null;
  kgStatus: KgMatchStatus;
  entityGrounding: "anchored" | "pronoun_subject";
  sourceSentence?: string;
}

export interface RewriteAddedTriple {
  subject: string;
  predicate: string;
  object: string;
  suggested?: boolean;
}

export interface RewriteAddedEntity {
  name: string;
  suggested?: boolean;
}

export interface RewriteAttemptSummary {
  attempt: number;
  composite: number;
  newFrontTripleCount: number;
  entitiesAfter: number;
}

export interface RewriteRow {
  id: string;
  runId: string;
  passageId: string;
  query: string;
  original: string;
  rewritten: string;
  beforeComposite: number;
  afterComposite: number;
  delta: number;
  accepted: boolean;
  /** DeepSeek Search rerank before/after rewrite (when API key configured). */
  deepseekRerank?: {
    before?: { position: number | null; rerankScore: number | null; authority: number | null };
    after?: { position: number | null; rerankScore: number | null; authority: number | null };
  } | null;
  attemptCount?: number;
  attempts?: RewriteAttemptSummary[];
  addedTriples?: RewriteAddedTriple[];
  addedEntities?: RewriteAddedEntity[];
  entitiesBefore?: number | null;
  entitiesAfter?: number | null;
  frontLead?: string | null;
  newFrontTripleCount?: number;
}

export interface HistoryEntry {
  runId: string;
  createdAt: string;
  overallScore: number;
  queries: string[];
}

export interface SchemaAudit {
  jsonLd: Record<string, unknown> | null;
  alignment: {
    matched: { schemaField: string; predicate: string }[];
    missingFromSchema: { predicate: string; subject: string; object: string }[];
    missingFromText: { schemaField: string; hint: string }[];
  };
}

export interface CompetitorGap {
  url: string;
  tripleCount: number;
  wordCount: number;
  density: number;
}
