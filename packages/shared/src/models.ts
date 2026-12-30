/** Verified against Cloudflare Workers AI catalog (Oct 2026). */
export const MODEL_EMBEDDING = "@cf/baai/bge-m3";
export const MODEL_RERANKER = "@cf/baai/bge-reranker-base";
export const MODEL_LLM = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
/**
 * Cheaper model for structured extraction (triples, entity lists). ~6.5x cheaper
 * input / ~5.9x cheaper output than 70B in Workers AI neurons; the 70B model is
 * kept only for the rewrite prose itself.
 */
export const MODEL_LLM_EXTRACT = "@cf/meta/llama-3.1-8b-instruct-fp8-fast";

/** Default for IF-GEO content optimization pipeline (override via env / job config). */
export const MODEL_CONTENT_OPT = MODEL_LLM;

export const SCORE_WEIGHTS = {
  cosine: 0.45,
  maxsim: 0.35,
  rerank: 0.2,
} as const;

export const TOP_K_PASSAGES = 3;

/** Legacy scoring fingerprint (v1 pooled min-max + mean top-k). */
export const SCORING_VERSION_V1 = "v1-b964b175";

/** Current scoring math (absolute/pooled features, DCG rollup, phrase IDF). */
export const SCORING_VERSION_V2 = "v2";

export const SCORING_VERSION_DESCRIPTOR = {
  version: SCORING_VERSION_V2,
  featureWeights: SCORE_WEIGHTS,
  rerank: {
    batchRule:
      "If every raw score is in [0,1], clamp; otherwise apply sigmoid to all scores in the batch.",
    note: "Avoids piecewise discontinuity at raw=1 when logits and probabilities are mixed.",
  },
  normalization: {
    modes: ["pooled-minmax", "absolute"] as const,
    absoluteBounds: { cosine: [0.35, 0.85], maxsim: [0.35, 0.85] },
    poolEpsilon: 1e-6,
    degeneratePool: "Falls back to absolute bounds when pooled range < poolEpsilon.",
  },
  rollup: {
    modes: ["dcg", "mean"] as const,
    defaultTopK: 3,
    dcg: "Discount 1/log2(rank+1), weights normalized to sum 1.",
  },
  phrases: {
    maxPhrasesPerPassage: 48,
    priority: "trigrams > bigrams > unigrams, then by IDF desc, then length desc.",
  },
} as const;

export type NormalizationMode = "pooled-minmax" | "absolute";
export type RollupMode = "dcg" | "mean";

export type AbsoluteBounds = {
  cosine: [number, number];
  maxsim: [number, number];
};

export type ScoringConfig = {
  normalizationMode: NormalizationMode;
  absoluteBounds: AbsoluteBounds;
  poolEpsilon: number;
  rollup: RollupMode;
  topK: number;
  maxPhrasesPerPassage: number;
};

/** Whether two stored runs can be compared point-to-point (same scoring math). */
export function scoringVersionsComparable(
  a: string | null | undefined,
  b: string | null | undefined,
): boolean {
  const left = a ?? SCORING_VERSION_V1;
  const right = b ?? SCORING_VERSION_V1;
  return left === right;
}

export const DEFAULT_SCORING_CONFIG: ScoringConfig = {
  normalizationMode: "pooled-minmax",
  absoluteBounds: {
    cosine: [0.35, 0.85],
    maxsim: [0.35, 0.85],
  },
  poolEpsilon: 1e-6,
  rollup: "dcg",
  topK: 3,
  maxPhrasesPerPassage: 48,
};

export const TRIPLE_EXTRACTION_JSON_SCHEMA = {
  type: "object",
  properties: {
    triples: {
      type: "array",
      items: {
        type: "object",
        properties: {
          subject: { type: "string" },
          predicate: { type: "string" },
          object: { type: "string" },
        },
        required: ["subject", "predicate", "object"],
        additionalProperties: false,
      },
    },
  },
  required: ["triples"],
  additionalProperties: false,
} as const;

export const TRIPLE_SYSTEM_PROMPT = `You extract factual subject–predicate–object triples from local-business web copy.

Rules:
- subject MUST be a named entity (business name, person name, place, or product)—never pronouns like We, Our, They, It.
- predicate MUST be precise camelCase verbs or relations: operatesIn, providesService, chargesRate, employsAttorney, servesArea, foundedYear, licensedIn, etc.
- object MUST be an explicit fact stated in the text—no inference or marketing fluff.
- Only include triples directly supported by the passage. Omit hedged or vague claims.
- Return JSON only matching the schema.`;