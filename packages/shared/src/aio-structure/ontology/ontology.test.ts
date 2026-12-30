import { describe, expect, it } from "vitest";
import { buildOntologyGraph } from "./build-graph.js";
import { mergeEntityMentions } from "./entity-merge.js";
import { validateOntologyShapes } from "./shacl-shapes.js";
import { diffTextFactsVsMarkup } from "./jsonld-diff.js";
import { mapTriplesToOntologyFacts } from "./map-triples.js";
import type { TypedFact } from "./types.js";

describe("ontology graph", () => {
  it("drops predicates that are not valid schema.org properties", () => {
    const facts = mapTriplesToOntologyFacts(
      [
        { subject: "Acme", predicate: "employsTechnician", object: "Joe" },
        { subject: "Acme", predicate: "usesTechnology", object: "Hydro-jet" },
        { subject: "Acme", predicate: "hasPhone", object: "863-555-1212" },
      ],
      { businessLabel: "Acme Plumbing" },
    );
    expect(facts.some((f) => f.property === "telephone")).toBe(true);
    expect(facts.some((f) => f.property === "employsTechnician")).toBe(false);
  });

  it("keeps offer and hours predicates on allowlist", () => {
    const facts = mapTriplesToOntologyFacts(
      [
        { subject: "Acme", predicate: "offers", object: "drain cleaning" },
        { subject: "Acme", predicate: "openHours", object: "Mon-Fri 8-5" },
      ],
      { businessLabel: "Acme Plumbing" },
    );
    expect(facts.some((f) => f.property === "makesOffer")).toBe(true);
    expect(facts.some((f) => f.property === "openingHoursSpecification")).toBe(true);
  });

  it("maps triples to schema.org properties", () => {
    const facts = mapTriplesToOntologyFacts(
      [
        { subject: "Acme Plumbing", predicate: "hasPhone", object: "(863) 555-1212" },
        { subject: "Acme Plumbing", predicate: "servesArea", object: "Lakeland, FL" },
      ],
      { businessLabel: "Acme Plumbing", businessType: "Plumber" },
    );
    expect(facts.some((f) => f.property === "telephone")).toBe(true);
    expect(facts.some((f) => f.property === "areaServed")).toBe(true);
  });

  it("does not merge unrelated brand-like subjects", () => {
    const raw: TypedFact[] = [
      {
        id: "1",
        subjectId: "a",
        subjectLabel: "Roto-Rooter Lakeland",
        subjectType: "Plumber",
        property: "name",
        object: "Roto-Rooter Lakeland",
      },
      {
        id: "2",
        subjectId: "b",
        subjectLabel: "Polk County",
        subjectType: "LocalBusiness",
        property: "areaServed",
        object: "Polk County",
      },
    ];
    const { facts } = mergeEntityMentions(raw, "Acme Plumbing");
    const subjects = new Set(facts.map((f) => f.subjectLabel));
    expect(subjects.has("Polk County")).toBe(true);
    expect(facts.filter((f) => f.subjectLabel === "Acme Plumbing").length).toBe(0);
  });

  it("merges brand aliases", () => {
    const raw: TypedFact[] = [
      {
        id: "1",
        subjectId: "a",
        subjectLabel: "Acme Plumbing LLC",
        subjectType: "Plumber",
        property: "name",
        object: "Acme Plumbing LLC",
      },
      {
        id: "2",
        subjectId: "b",
        subjectLabel: "Acme Plumbing",
        subjectType: "Plumber",
        property: "telephone",
        object: "863-555-1212",
      },
    ];
    const { entities, facts } = mergeEntityMentions(raw, "Acme Plumbing");
    expect(entities.length).toBeLessThanOrEqual(2);
    expect(facts.every((f) => f.subjectId === facts[0]!.subjectId)).toBe(true);
  });

  it("validates required name", () => {
    const { errors } = validateOntologyShapes([
      {
        id: "1",
        subjectId: "x",
        subjectLabel: "Biz",
        subjectType: "LocalBusiness",
        property: "telephone",
        object: "555-1212",
      },
    ]);
    expect(errors.some((e) => e.property === "name")).toBe(true);
  });

  it("diffs text vs markup and builds supplemental JSON-LD", () => {
    const graph = buildOntologyGraph({
      triples: [
        { subject: "Acme", predicate: "hasPhone", object: "863-555-9999" },
        { subject: "Acme", predicate: "named", object: "Acme Plumbing" },
      ],
      businessLabel: "Acme Plumbing",
      businessType: "Plumber",
      jsonLd: { "@type": "Plumber", name: "Acme Plumbing" },
      source: "heuristic",
    });
    expect(graph.markupDiff.textNotInMarkup.some((d) => d.property === "telephone")).toBe(true);
    expect(graph.suggestedJsonLd).toContain("telephone");
    const diffOnly = diffTextFactsVsMarkup(
      mapTriplesToOntologyFacts(
        [{ subject: "A", predicate: "named", object: "A Co" }],
        { businessLabel: "A Co" },
      ),
      [],
    );
    expect(diffOnly.textNotInMarkup.length).toBeGreaterThan(0);
  });

  it("aligns opening hours text with JSON-LD specification property", () => {
    const textFacts = mapTriplesToOntologyFacts(
      [{ subject: "Acme", predicate: "openHours", object: "Mon-Fri 8am-6pm" }],
      { businessLabel: "Acme Plumbing" },
    );
    const markupFacts = mapTriplesToOntologyFacts([], { businessLabel: "Acme Plumbing" });
    markupFacts.push({
      id: "m1",
      subjectId: "markup:root",
      subjectLabel: "Acme Plumbing",
      subjectType: "LocalBusiness",
      property: "openingHoursSpecification",
      object: "Mon-Fri 8am-6pm",
      sourceSentence: "(JSON-LD)",
    });
    const diff = diffTextFactsVsMarkup(textFacts, markupFacts);
    expect(diff.textNotInMarkup.some((d) => d.property.includes("openingHours"))).toBe(false);
    expect(
      diff.aligned.some(
        (d) => d.property === "openingHours" || d.property === "openingHoursSpecification",
      ),
    ).toBe(true);
  });
});