import type { ExtractedTriple } from "../triples.js";
import type { CompetitorGapTriple } from "../competitor-gap.js";
import type { OntologyGraphResult } from "./ontology/types.js";

export const OPENING_WORD_LIMIT = 100;

export type DefinitionalSentence = {
  text: string;
  pattern: "is" | "are" | "provides" | "offers" | "other";
  inOpening: boolean;
};

export type EntityCategory =
  | "brand"
  | "location"
  | "service"
  | "phone"
  | "address"
  | "credential"
  | "hours"
  | "other";

export type CategorizedEntity = {
  name: string;
  category: EntityCategory;
};

export type AnswerFirstQueryResult = {
  query: string;
  openingScore: number;
  bestPassageScore: number;
  pass: boolean;
  bestPassageIdx: number;
  bestPassageWordOffset: number;
};

export type EntityDensityResult = {
  entities: CategorizedEntity[];
  per100Words: number;
  competitors: {
    url: string;
    per100Words: number;
    entities: CategorizedEntity[];
  }[];
  missingFromPage: { name: string; category: EntityCategory; seenOn: string[] }[];
};

export type FactExtractionResult = {
  facts: ExtractedTriple[];
  source: "llm" | "heuristic" | "mixed";
  missingVsCompetitors: CompetitorGapTriple[];
  ontology: OntologyGraphResult;
};

export type BlufRewriteResult = {
  summary: string;
  wordCount: number;
  beforeComposite: number;
  afterComposite: number;
  delta: number;
  query: string;
  warnings: string[];
  numericViolations: string[];
};

export type StructureAuditPayload = {
  scoringVersion: string;
  openingWordCount: number;
  totalWordCount: number;
  answerFirst: AnswerFirstQueryResult[];
  definitions: {
    count: number;
    examples: DefinitionalSentence[];
    hasDefinitionInOpening: boolean;
    flaggedNone: boolean;
  };
  entityDensity: EntityDensityResult;
  facts: FactExtractionResult;
  bluf?: BlufRewriteResult | null;
};