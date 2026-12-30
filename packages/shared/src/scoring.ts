import {
  DEFAULT_SCORING_CONFIG,
  type NormalizationMode,
  type ScoringConfig,
} from "./models.js";

export {
  DEFAULT_SCORING_CONFIG,
  SCORING_VERSION_DESCRIPTOR,
  SCORING_VERSION_V1,
  SCORING_VERSION_V2,
} from "./models.js";
export type { ScoringConfig, AbsoluteBounds, NormalizationMode } from "./models.js";

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i]! * b[i]!;
    na += a[i]! * a[i]!;
    nb += b[i]! * b[i]!;
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}

export function sigmoid(x: number): number {
  if (x > 20) return 1;
  if (x < -20) return 0;
  return 1 / (1 + Math.exp(-x));
}

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

/** Normalize a batch of reranker scores to [0,1] with a single rule for the whole batch. */
export function normalizeRerankBatch(raw: number[]): number[] {
  if (raw.length === 0) return [];
  const allUnit = raw.every((s) => s >= 0 && s <= 1);
  if (allUnit) return raw.map(clamp01);
  return raw.map((s) => sigmoid(s));
}

/** Normalize one reranker score (delegates to {@link normalizeRerankBatch}). */
export function normalizeRerank(raw: number): number {
  return normalizeRerankBatch([raw])[0]!;
}

export function absoluteNormalize(value: number, bounds: [number, number]): number {
  const [lo, hi] = bounds;
  if (hi <= lo) return 0.5;
  return clamp01((value - lo) / (hi - lo));
}

export function pooledMinMaxNormalize(
  values: number[],
  pool: number[],
  epsilon: number,
  absoluteFallback: [number, number],
): number[] {
  if (values.length === 0) return [];
  const source = pool.length > 0 ? pool : values;
  const min = Math.min(...source);
  const max = Math.max(...source);
  if (max - min < epsilon) {
    return values.map((v) => absoluteNormalize(v, absoluteFallback));
  }
  return values.map((v) => clamp01((v - min) / (max - min)));
}

export function normalizeFeatureValues(
  values: number[],
  pool: number[],
  mode: NormalizationMode,
  bounds: [number, number],
  epsilon: number,
): number[] {
  if (mode === "absolute") {
    return values.map((v) => absoluteNormalize(v, bounds));
  }
  return pooledMinMaxNormalize(values, pool, epsilon, bounds);
}

export function compositeScore(
  cosNorm: number,
  maxsimNorm: number,
  rerankNorm: number,
): number {
  return 100 * (0.45 * cosNorm + 0.35 * maxsimNorm + 0.2 * rerankNorm);
}

export function minMaxNormalize(values: number[]): number[] {
  if (values.length === 0) return [];
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (max === min) return values.map(() => 0.5);
  return values.map((v) => (v - min) / (max - min));
}

export const STOPWORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "in",
  "on",
  "at",
  "to",
  "for",
  "of",
  "as",
  "by",
  "with",
  "from",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "have",
  "has",
  "had",
  "do",
  "does",
  "did",
  "will",
  "would",
  "could",
  "should",
  "may",
  "might",
  "must",
  "shall",
  "can",
  "this",
  "that",
  "these",
  "those",
  "it",
  "its",
  "they",
  "them",
  "their",
  "we",
  "our",
  "you",
  "your",
  "he",
  "she",
  "his",
  "her",
  "who",
  "which",
  "what",
  "when",
  "where",
  "why",
  "how",
  "all",
  "each",
  "every",
  "both",
  "few",
  "more",
  "most",
  "other",
  "some",
  "such",
  "no",
  "nor",
  "not",
  "only",
  "own",
  "same",
  "so",
  "than",
  "too",
  "very",
  "just",
  "about",
  "into",
  "through",
  "during",
  "before",
  "after",
  "above",
  "below",
  "between",
  "under",
  "again",
  "further",
  "then",
  "once",
  "here",
  "there",
  "any",
  "if",
]);

function tokenizeNoStopwords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s'-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

/** Lowercased n-grams (1–3) with stopwords removed from token stream. */
export function phraseNgrams(text: string): {
  unigrams: string[];
  bigrams: string[];
  trigrams: string[];
} {
  const words = tokenizeNoStopwords(text);
  const unigrams = [...new Set(words)];
  const bigrams: string[] = [];
  const trigrams: string[] = [];
  for (let i = 0; i < words.length - 1; i++) {
    bigrams.push(`${words[i]} ${words[i + 1]}`);
    if (i < words.length - 2) {
      trigrams.push(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
    }
  }
  return { unigrams, bigrams, trigrams };
}

/** Document-frequency IDF over passage texts (log((N+1)/(df+1))+1). */
export function computePhraseIdf(passageTexts: string[]): Map<string, number> {
  const N = passageTexts.length;
  const df = new Map<string, number>();
  for (const text of passageTexts) {
    const { unigrams, bigrams, trigrams } = phraseNgrams(text);
    const seen = new Set([...unigrams, ...bigrams, ...trigrams]);
    for (const phrase of seen) {
      df.set(phrase, (df.get(phrase) ?? 0) + 1);
    }
  }
  const idf = new Map<string, number>();
  for (const [phrase, count] of df) {
    idf.set(phrase, Math.log((N + 1) / (count + 1)) + 1);
  }
  return idf;
}

type PhraseCandidate = { phrase: string; idf: number; kind: 3 | 2 | 1 };

function phraseKindRank(kind: 3 | 2 | 1): number {
  return kind === 3 ? 3 : kind === 2 ? 2 : 1;
}

/** Select up to `cap` phrases: trigrams > bigrams > unigrams, then IDF, then length. */
export function selectPhraseUnits(
  text: string,
  idfMap: Map<string, number>,
  cap: number,
): string[] {
  const { unigrams, bigrams, trigrams } = phraseNgrams(text);
  const candidates: PhraseCandidate[] = [];
  const push = (phrases: string[], kind: 3 | 2 | 1) => {
    for (const phrase of phrases) {
      candidates.push({
        phrase,
        idf: idfMap.get(phrase) ?? 1,
        kind,
      });
    }
  };
  push(trigrams, 3);
  push(bigrams, 2);
  push(unigrams, 1);

  const seen = new Set<string>();
  const sorted = candidates
    .filter((c) => {
      if (seen.has(c.phrase)) return false;
      seen.add(c.phrase);
      return true;
    })
    .sort((a, b) => {
      const kr = phraseKindRank(b.kind) - phraseKindRank(a.kind);
      if (kr !== 0) return kr;
      if (b.idf !== a.idf) return b.idf - a.idf;
      return b.phrase.length - a.phrase.length;
    });

  return sorted.slice(0, cap).map((c) => c.phrase);
}

/** Tokenize into unigrams and simple noun-phrase n-grams (2–3 words). */
export function phraseUnits(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^\w\s'-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1);
  const units = new Set<string>(words);
  for (let i = 0; i < words.length - 1; i++) {
    units.add(`${words[i]} ${words[i + 1]}`);
    if (i < words.length - 2) {
      units.add(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
    }
  }
  return [...units];
}

export function approximateMaxSim(
  queryEmbeddings: Map<string, number[]>,
  passageEmbeddings: Map<string, number[]>,
): number {
  const qKeys = [...queryEmbeddings.keys()];
  if (qKeys.length === 0) return 0;
  let sum = 0;
  for (const qk of qKeys) {
    const qv = queryEmbeddings.get(qk)!;
    let best = -1;
    for (const pv of passageEmbeddings.values()) {
      const c = cosineSimilarity(qv, pv);
      if (c > best) best = c;
    }
    sum += best < 0 ? 0 : best;
  }
  return sum / qKeys.length;
}

function dcgWeights(k: number): number[] {
  const raw = Array.from({ length: k }, (_, i) => 1 / Math.log2(i + 2));
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((w) => w / sum);
}

/** DCG-style page score: top-k passage composites with normalized 1/log2(rank+1) weights. */
export function pageQueryScoreDcg(passageComposites: number[], k = 3): number {
  const sorted = [...passageComposites].sort((a, b) => b - a);
  const top = sorted.slice(0, k);
  if (top.length === 0) return 0;
  const weights = dcgWeights(top.length);
  return top.reduce((acc, score, i) => acc + score * weights[i]!, 0);
}

export function pageQueryScore(passageComposites: number[], k = 3): number {
  const sorted = [...passageComposites].sort((a, b) => b - a);
  const top = sorted.slice(0, k);
  if (top.length === 0) return 0;
  return top.reduce((a, b) => a + b, 0) / top.length;
}

export function pageQueryScoreRollup(
  passageComposites: number[],
  config: Pick<ScoringConfig, "rollup" | "topK"> = DEFAULT_SCORING_CONFIG,
): number {
  if (config.rollup === "dcg") {
    return pageQueryScoreDcg(passageComposites, config.topK);
  }
  return pageQueryScore(passageComposites, config.topK);
}

const GENERIC_PHRASES = [
  "proud to provide",
  "top-rated",
  "best in class",
  "world-class",
  "leading provider",
  "committed to excellence",
];

export function fillerScoreForSentence(
  sentenceCosMax: number,
  hasTriple: boolean,
  hasNamedEntity: boolean,
  sentenceLower: string,
): number {
  let filler = 1 - sentenceCosMax;
  if (hasTriple) filler -= 0.15;
  if (hasNamedEntity) filler -= 0.1;
  for (const p of GENERIC_PHRASES) {
    if (sentenceLower.includes(p)) filler += 0.12;
  }
  return Math.max(0, Math.min(1, filler));
}

const NUMERIC_LITERAL_PATTERN =
  /\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b|\$\d{1,3}(?:,\d{3})*(?:\.\d+)?|\d{1,3}(?:,\d{3})*(?:\.\d+)?%|\b\d+(?:\.\d+)?\s*(?:%|percent|px|em|rem|pt|mph|kph|kg|lb|lbs|oz|g|mg|ml|l|km|mi|miles?|ft|in|cm|mm|m|hours?|hrs?|minutes?|mins?|seconds?|secs?|years?|yrs?|months?|days?)\b/gi;

/** Extract normalized numeric literals (currency, %, dates, measurements). */
export function extractNumericLiterals(text: string): string[] {
  const matches = text.match(NUMERIC_LITERAL_PATTERN);
  if (!matches) return [];
  return [...new Set(matches.map((m) => m.trim().toLowerCase()))];
}

function literalsFromSources(texts: string[]): Set<string> {
  const out = new Set<string>();
  for (const t of texts) {
    for (const lit of extractNumericLiterals(t)) out.add(lit);
  }
  return out;
}

/** Candidate literals not present in original or any allowed source passage. */
export function numericGroundingViolations(
  original: string,
  candidate: string,
  allowedSourceTexts: string[],
): string[] {
  const allowed = literalsFromSources([original, ...allowedSourceTexts]);
  const candidateLits = extractNumericLiterals(candidate);
  return candidateLits.filter((lit) => !allowed.has(lit));
}

/** Mid-sentence capitalized tokens (likely named entities), excluding sentence-initial words. */
export function sentenceHasMidCapitalEntity(text: string): boolean {
  const sentences = text.split(/(?<=[.!?])\s+/);
  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;
    const words = trimmed.split(/\s+/);
    for (let i = 1; i < words.length; i++) {
      const w = words[i]!.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "");
      if (w.length >= 2 && /^[A-Z][a-z]+/.test(w)) return true;
    }
  }
  return false;
}

export function passageEmbedText(headingPath: string, text: string): string {
  const heading = headingPath.trim();
  if (!heading || /^body$/i.test(heading)) return text;
  return `${heading}: ${text}`;
}

/** V2 helper: composite from raw features using config normalization. */
export function compositeScoreFromRaw(
  rawCosine: number,
  rawMaxsim: number,
  rawRerank: number,
  pool: { cosine: number[]; maxsim: number[] },
  config: ScoringConfig = DEFAULT_SCORING_CONFIG,
): number {
  const cosNorm = normalizeFeatureValues(
    [rawCosine],
    pool.cosine,
    config.normalizationMode,
    config.absoluteBounds.cosine,
    config.poolEpsilon,
  )[0]!;
  const maxsimNorm = normalizeFeatureValues(
    [rawMaxsim],
    pool.maxsim,
    config.normalizationMode,
    config.absoluteBounds.maxsim,
    config.poolEpsilon,
  )[0]!;
  const rerankNorm = normalizeRerank(rawRerank);
  const raw = compositeScore(cosNorm, maxsimNorm, rerankNorm);
  return clamp01(raw / 100) * 100;
}