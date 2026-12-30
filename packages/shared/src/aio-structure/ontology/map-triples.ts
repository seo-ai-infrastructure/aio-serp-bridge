import type { ExtractedTriple } from "../../triples.js";
import { isAllowedSchemaOrgProperty } from "./allowlist.js";
import { PREDICATE_TO_SCHEMA_PROPERTY } from "./vocabulary.js";
import type { TypedFact } from "./types.js";

let _seq = 0;
function nextId() {
  return `f-${++_seq}`;
}

const PHONE_IN_TEXT = /(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/g;

/** Map SVO triples + inline signals to schema.org typed facts. */
export function mapTriplesToOntologyFacts(
  triples: ExtractedTriple[],
  opts: {
    businessLabel: string;
    businessType?: string;
    sourcePassageIdx?: number;
  },
): TypedFact[] {
  const subjectType = opts.businessType ?? "LocalBusiness";
  const subjectId = "text:root";
  const facts: TypedFact[] = [];

  for (const t of triples) {
    const mapped = PREDICATE_TO_SCHEMA_PROPERTY[t.predicate];
    const property =
      mapped ??
      (isAllowedSchemaOrgProperty(t.predicate) ? t.predicate : undefined);
    if (!property || !isAllowedSchemaOrgProperty(property)) continue;
    facts.push({
      id: nextId(),
      subjectId,
      subjectLabel: t.subject.trim() || opts.businessLabel,
      subjectType: subjectType as TypedFact["subjectType"],
      property,
      object: t.object.trim(),
    });
  }

  for (const t of triples) {
    const phones = t.object.match(PHONE_IN_TEXT);
    if (phones) {
      for (const p of phones) {
        facts.push({
          id: nextId(),
          subjectId,
          subjectLabel: opts.businessLabel,
          subjectType: subjectType as TypedFact["subjectType"],
          property: "telephone",
          object: p,
          sourceSentence: `${t.subject} ${t.predicate} ${t.object}`.slice(0, 200),
          sourcePassageIdx: opts.sourcePassageIdx,
        });
      }
    }
  }

  const nameFact = facts.find((f) => f.property === "name");
  if (!nameFact && opts.businessLabel) {
    facts.push({
      id: nextId(),
      subjectId,
      subjectLabel: opts.businessLabel,
      subjectType: subjectType as TypedFact["subjectType"],
      property: "name",
      object: opts.businessLabel,
    });
  }

  const seen = new Set<string>();
  return facts.filter((f) => {
    const k = `${f.property}\0${f.object.toLowerCase()}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}