import type { ExtractedTriple } from "../../triples.js";
import type { OntologyGraphResult } from "./types.js";
import { isAllowedSchemaOrgProperty } from "./allowlist.js";
import { mapTriplesToOntologyFacts } from "./map-triples.js";
import { mergeEntityMentions } from "./entity-merge.js";
import { validateOntologyShapes } from "./shacl-shapes.js";
import { typedFactsFromJsonLd } from "./jsonld-parse.js";
import { diffTextFactsVsMarkup } from "./jsonld-diff.js";
import {
  generateSupplementalJsonLd,
  inferBusinessType,
} from "./jsonld-generate.js";
import { compareOntologyToCompetitors } from "./graph-compare.js";

export function buildOntologyGraph(opts: {
  triples: ExtractedTriple[];
  businessLabel: string;
  businessType?: string;
  jsonLd: Record<string, unknown> | null;
  source: "llm" | "heuristic" | "mixed";
  competitorGraphs?: { url: string; facts: ReturnType<typeof mapTriplesToOntologyFacts> }[];
}): OntologyGraphResult {
  const rawFacts = mapTriplesToOntologyFacts(opts.triples, {
    businessLabel: opts.businessLabel,
    businessType: opts.businessType,
  });
  const filteredRaw = rawFacts.filter((f) => isAllowedSchemaOrgProperty(f.property));
  const { facts, entities } = mergeEntityMentions(filteredRaw, opts.businessLabel);
  const validation = validateOntologyShapes(facts);
  const markupFacts = typedFactsFromJsonLd(opts.jsonLd, opts.businessLabel);
  const markupDiff = diffTextFactsVsMarkup(facts, markupFacts);
  const businessType = inferBusinessType(facts, opts.businessType ?? "LocalBusiness");
  const suggestedJsonLd = generateSupplementalJsonLd(
    opts.businessLabel,
    businessType,
    markupDiff,
    opts.jsonLd,
  );
  const competitorGaps = compareOntologyToCompetitors(
    facts,
    (opts.competitorGraphs ?? []).map((c) => ({ url: c.url, facts: c.facts })),
  );

  return {
    facts,
    entities,
    validation,
    markupDiff,
    suggestedJsonLd,
    competitorGaps: competitorGaps.slice(0, 40),
    source: opts.source,
  };
}