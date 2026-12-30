import type { SchemaOrgBusinessType } from "./vocabulary.js";

export type TypedFact = {
  id: string;
  subjectId: string;
  subjectLabel: string;
  subjectType: SchemaOrgBusinessType | "Service" | "PostalAddress" | "Offer";
  property: string;
  object: string;
  sourceSentence?: string;
  sourcePassageIdx?: number;
};

export type MergedEntity = {
  id: string;
  canonicalLabel: string;
  types: string[];
  aliases: string[];
};

export type ValidationIssue = {
  level: "error" | "warning";
  shape: string;
  property?: string;
  message: string;
  factId?: string;
};

export type MarkupDiffItem = {
  property: string;
  textValue: string;
  markupValue?: string;
  kind: "text_only" | "markup_only" | "mismatch" | "aligned";
};

export type MarkupDiffResult = {
  textNotInMarkup: MarkupDiffItem[];
  markupNotInText: MarkupDiffItem[];
  aligned: MarkupDiffItem[];
};

export type CompetitorOntologyGap = {
  property: string;
  exampleObject: string;
  seenOn: string[];
};

export type OntologyGraphResult = {
  facts: TypedFact[];
  entities: MergedEntity[];
  validation: { errors: ValidationIssue[]; warnings: ValidationIssue[] };
  markupDiff: MarkupDiffResult;
  suggestedJsonLd: string;
  competitorGaps: CompetitorOntologyGap[];
  source: "llm" | "heuristic" | "mixed";
};