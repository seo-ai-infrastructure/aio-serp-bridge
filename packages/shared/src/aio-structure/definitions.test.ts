import { describe, expect, it } from "vitest";
import { detectDefinitionalSentences } from "./definitions.js";
import { answerFirstPass } from "./answer-first.js";
import { heuristicExtractFacts } from "./facts-heuristic.js";
import { openingTextFromPassages } from "./opening-window.js";

describe("detectDefinitionalSentences", () => {
  it("finds is/are and provides patterns", () => {
    const sentences = [
      "Roto-Rooter Lakeland is a full-service plumbing company serving Polk County.",
      "We offer 24/7 emergency drain cleaning.",
      "Call us today for a quote.",
    ];
    const found = detectDefinitionalSentences(sentences, 100);
    expect(found.length).toBeGreaterThanOrEqual(2);
    expect(found.some((d) => d.pattern === "is")).toBe(true);
  });
});

describe("answerFirstPass", () => {
  it("passes at threshold or relative to best", () => {
    expect(answerFirstPass(72, 90)).toBe(true);
    expect(answerFirstPass(80, 90)).toBe(true);
    expect(answerFirstPass(50, 90)).toBe(false);
  });
});

describe("heuristicExtractFacts", () => {
  it("extracts offer facts", () => {
    const facts = heuristicExtractFacts(
      "Acme Plumbing offers 24/7 drain cleaning in Lakeland.",
      "Acme Plumbing",
    );
    expect(facts.some((f) => f.predicate === "offers")).toBe(true);
  });
});

describe("openingTextFromPassages", () => {
  it("caps opening window", () => {
    const long = Array.from({ length: 150 }, (_, i) => `word${i}`).join(" ");
    const { text, wordCount } = openingTextFromPassages([{ text: long }], 100);
    expect(wordCount).toBe(100);
    expect(text.split(" ").length).toBe(100);
  });
});