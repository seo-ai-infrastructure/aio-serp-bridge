import { describe, expect, it } from "vitest";
import {
  alignTriplesToSchema,
  chunkTextForTriples,
  entityGroundingFlag,
  parseTripleExtractionLlmResponse,
  tripleDensity,
} from "./triples.js";

describe("entityGroundingFlag", () => {
  it("flags pronoun subjects", () => {
    expect(entityGroundingFlag("We")).toBe("pronoun_subject");
    expect(entityGroundingFlag("Acme Demo Law")).toBe("anchored");
  });
});

describe("tripleDensity", () => {
  it("computes per 100 words", () => {
    expect(tripleDensity(5, 500)).toBe(1);
  });
});

describe("alignTriplesToSchema", () => {
  it("finds missing from text", () => {
    const r = alignTriplesToSchema(
      [
        {
          subject: "Hoffman",
          predicate: "operatesIn",
          object: "Denver",
        },
      ],
      { areaServed: "Denver", telephone: "+1-303" },
    );
    expect(r.matched.length).toBeGreaterThan(0);
    expect(r.missingFromText.some((m) => m.schemaField === "telephone")).toBe(
      true,
    );
  });
});

describe("chunkTextForTriples", () => {
  it("returns at least one chunk", () => {
    expect(chunkTextForTriples("Short text.").length).toBe(1);
  });
});

describe("parseTripleExtractionLlmResponse", () => {
  it("reads triples from json_schema object responses", () => {
    const triples = parseTripleExtractionLlmResponse({
      triples: [
        {
          subject: "Acme Demo Law",
          predicate: "provides",
          object: "auto accident legal assistance",
          confidence: 0.9,
        },
      ],
    });
    expect(triples).toHaveLength(1);
    expect(triples[0]?.subject).toBe("Acme Demo Law");
  });

  it("parses JSON string without calling match on objects", () => {
    const json =
      '{"triples":[{"subject":"Firm","predicate":"serves","object":"Denver"}]}';
    expect(parseTripleExtractionLlmResponse(json)).toHaveLength(1);
    expect(parseTripleExtractionLlmResponse({ notTriples: true })).toEqual([]);
  });
});
