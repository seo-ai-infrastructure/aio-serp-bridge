import { describe, expect, it } from "vitest";
import {
  DEFAULT_SCORING_CONFIG,
  SCORING_VERSION_V1,
  SCORING_VERSION_V2,
  absoluteNormalize,
  compositeScore,
  compositeScoreFromRaw,
  computePhraseIdf,
  cosineSimilarity,
  extractNumericLiterals,
  fillerScoreForSentence,
  minMaxNormalize,
  normalizeFeatureValues,
  normalizeRerank,
  normalizeRerankBatch,
  numericGroundingViolations,
  pageQueryScore,
  pageQueryScoreDcg,
  pageQueryScoreRollup,
  passageEmbedText,
  phraseNgrams,
  phraseUnits,
  pooledMinMaxNormalize,
  selectPhraseUnits,
  sentenceHasMidCapitalEntity,
  sigmoid,
} from "./scoring.js";

describe("version constants", () => {
  it("exports v1 and v2 fingerprints", () => {
    expect(SCORING_VERSION_V1).toBe("v1-b964b175");
    expect(SCORING_VERSION_V2).toBe("v2");
    expect(DEFAULT_SCORING_CONFIG.rollup).toBe("dcg");
    expect(DEFAULT_SCORING_CONFIG.topK).toBe(3);
  });
});

describe("cosineSimilarity", () => {
  it("returns 1 for identical vectors", () => {
    expect(cosineSimilarity([1, 0, 0], [1, 0, 0])).toBeCloseTo(1);
  });
});

describe("compositeScore", () => {
  it("weights components correctly", () => {
    expect(compositeScore(1, 1, 1)).toBe(100);
    expect(compositeScore(0, 0, 0)).toBe(0);
  });
});

describe("absoluteNormalize", () => {
  it("maps bounds to 0–1 and clamps", () => {
    const b: [number, number] = [0.35, 0.85];
    expect(absoluteNormalize(0.35, b)).toBeCloseTo(0);
    expect(absoluteNormalize(0.85, b)).toBeCloseTo(1);
    expect(absoluteNormalize(0.6, b)).toBeCloseTo(0.5);
    expect(absoluteNormalize(0.1, b)).toBe(0);
    expect(absoluteNormalize(0.95, b)).toBe(1);
  });
});

describe("pooledMinMaxNormalize", () => {
  it("maps pool range to 0–1", () => {
    const pool = [0.4, 0.5, 0.8];
    expect(pooledMinMaxNormalize([0.4, 0.8], pool, 1e-6, [0.35, 0.85])).toEqual([
      0,
      1,
    ]);
  });

  it("clamps normalized values to [0, 1] when raw exceeds pool max", () => {
    const pool = [0.4, 0.5, 0.8];
    const out = pooledMinMaxNormalize([0.95], pool, 1e-6, [0.35, 0.85]);
    expect(out[0]).toBe(1);
  });

  it("uses absolute fallback when pool range < epsilon", () => {
    const pool = [0.5, 0.5, 0.5];
    const out = pooledMinMaxNormalize([0.6], pool, 1e-6, [0.35, 0.85]);
    expect(out[0]).toBeCloseTo(absoluteNormalize(0.6, [0.35, 0.85]));
  });

  it("handles single passage in pool via absolute fallback", () => {
    const out = pooledMinMaxNormalize([0.62], [0.62], 1e-6, [0.35, 0.85]);
    expect(out[0]).toBeCloseTo(0.54, 2);
  });
});

describe("normalizeFeatureValues", () => {
  it("absolute mode ignores pool", () => {
    const v = normalizeFeatureValues([0.6], [0.1, 0.9], "absolute", [0.35, 0.85], 1e-6);
    expect(v[0]).toBeCloseTo(0.5);
  });

  it("pooled mode uses pool extrema", () => {
    const v = normalizeFeatureValues(
      [0.5],
      [0.4, 0.6, 0.8],
      "pooled-minmax",
      [0.35, 0.85],
      1e-6,
    );
    expect(v[0]).toBeCloseTo(0.25);
  });
});

describe("normalizeRerankBatch", () => {
  it("clamps when every score is already in [0,1]", () => {
    expect(normalizeRerankBatch([0, 0.5, 1])).toEqual([0, 0.5, 1]);
    expect(normalizeRerankBatch([1.2])).toEqual([sigmoid(1.2)]);
  });

  it("applies sigmoid to entire batch when any score is out of range", () => {
    const raw = [0.9, 1.0, 1.1];
    const out = normalizeRerankBatch(raw);
    expect(out[0]).toBeCloseTo(sigmoid(0.9));
    expect(out[1]).toBeCloseTo(sigmoid(1.0));
    expect(out[2]).toBeCloseTo(sigmoid(1.1));
  });

  it("batch normalization is monotonic when logits exceed 1 (no per-score clamp jump)", () => {
    const raw = [0.95, 1.05, 1.15];
    const out = normalizeRerankBatch(raw);
    expect(out[0]!).toBeLessThan(out[1]!);
    expect(out[1]!).toBeLessThan(out[2]!);
    expect(out).toEqual(raw.map((x) => sigmoid(x)));
    expect(normalizeRerank(0.5)).toBe(normalizeRerankBatch([0.5])[0]);
  });
});

describe("pageQueryScore rollup", () => {
  it("averages top k (mean)", () => {
    expect(pageQueryScore([90, 80, 70, 10], 3)).toBe(80);
  });

  it("DCG weights favor higher ranks", () => {
    const scores = [100, 50, 25];
    const dcg = pageQueryScoreDcg(scores, 3);
    const mean = pageQueryScore(scores, 3);
    expect(dcg).toBeGreaterThan(mean * 0.85);
    expect(dcg).toBeLessThan(100);
  });

  it("pageQueryScoreRollup respects config", () => {
    const scores = [90, 60, 30];
    expect(
      pageQueryScoreRollup(scores, { rollup: "mean", topK: 3 }),
    ).toBe(pageQueryScore(scores, 3));
    expect(
      pageQueryScoreRollup(scores, { rollup: "dcg", topK: 3 }),
    ).toBe(pageQueryScoreDcg(scores, 3));
  });
});

describe("phrase n-grams and selection", () => {
  it("phraseNgrams strips stopwords and lowercases", () => {
    const { unigrams, bigrams } = phraseNgrams("The Denver Car Accident Lawyer");
    expect(unigrams).toContain("denver");
    expect(unigrams).not.toContain("the");
    expect(bigrams).toContain("denver car");
  });

  it("selectPhraseUnits prefers trigrams over bigrams over unigrams at equal IDF", () => {
    const idf = new Map<string, number>([
      ["alpha beta gamma", 2],
      ["beta gamma zeta", 2],
      ["gamma zeta", 2],
      ["zeta", 2],
    ]);
    const picked = selectPhraseUnits(
      "alpha beta gamma zeta",
      idf,
      3,
    );
    expect(picked[0]).toBe("alpha beta gamma");
    expect(picked[1]).toBe("beta gamma zeta");
    expect(picked[2]).toBe("gamma zeta");
  });

  it("phraseUnits (legacy) includes bigrams", () => {
    const u = phraseUnits("denver car accident");
    expect(u).toContain("denver");
    expect(u).toContain("denver car");
  });
});

describe("minMaxNormalize", () => {
  it("maps range to 0-1", () => {
    expect(minMaxNormalize([0, 50, 100])).toEqual([0, 0.5, 1]);
  });
});

describe("fillerScoreForSentence", () => {
  it("penalizes generic marketing phrases", () => {
    const base = fillerScoreForSentence(0.5, false, false, "we help clients.");
    const withGeneric = fillerScoreForSentence(
      0.5,
      false,
      false,
      "we are a top-rated firm.",
    );
    expect(withGeneric).toBeGreaterThan(base);
  });
});

describe("sentenceHasMidCapitalEntity", () => {
  it("detects mid-sentence capitals", () => {
    expect(sentenceHasMidCapitalEntity("We serve Denver clients.")).toBe(true);
    expect(sentenceHasMidCapitalEntity("Denver clients win.")).toBe(false);
  });
});

describe("extractNumericLiterals", () => {
  it("captures currency, percent, dates, and units", () => {
    const lits = extractNumericLiterals(
      "Fees start at $1,250.50 (15%) on 2024-06-01 or 6/1/24 for 30 miles.",
    );
    expect(lits.some((l) => l.includes("$"))).toBe(true);
    expect(lits.some((l) => l.includes("%"))).toBe(true);
    expect(lits.some((l) => l.includes("2024"))).toBe(true);
    expect(lits.some((l) => l.includes("mile"))).toBe(true);
  });
});

describe("numericGroundingViolations", () => {
  it("flags new numbers in candidate", () => {
    const original = "Consultation is $200.";
    const candidate = "Consultation is $200 with a $999 flat fee.";
    const violations = numericGroundingViolations(original, candidate, []);
    expect(violations.length).toBeGreaterThan(0);
  });

  it("flags invented literals even when candidate repeats them in allowed sources", () => {
    const original = "Consultation is $200.";
    const candidate = "Consultation is $200 with a $999 flat fee.";
    const violationsIfCandidateWhitelisted = numericGroundingViolations(original, candidate, [
      candidate,
    ]);
    expect(violationsIfCandidateWhitelisted.length).toBe(0);
    const violations = numericGroundingViolations(original, candidate, []);
    expect(violations.some((v) => v.includes("999"))).toBe(true);
  });

  it("allows literals present in allowed sources", () => {
    const original = "Call us today.";
    const candidate = "Rates from $500.";
    const violations = numericGroundingViolations(original, candidate, [
      "Plans from $500 per month.",
    ]);
    expect(violations.filter((v) => v.includes("500")).length).toBe(0);
  });
});

describe("passageEmbedText", () => {
  it("prefixes heading unless Body", () => {
    expect(passageEmbedText("FAQ", "What we do")).toBe("FAQ: What we do");
    expect(passageEmbedText("Body", "Plain text")).toBe("Plain text");
    expect(passageEmbedText("body", "Plain text")).toBe("Plain text");
  });
});

describe("compositeScoreFromRaw absolute bounds shift", () => {
  it("changes composite when switching from pooled to absolute normalization", () => {
    const pool = {
      cosine: [0.4, 0.42, 0.44],
      maxsim: [0.5, 0.52, 0.54],
    };
    const raw = { cos: 0.41, maxsim: 0.51, rerank: 0.7 };
    const pooled = compositeScoreFromRaw(
      raw.cos,
      raw.maxsim,
      raw.rerank,
      pool,
      { ...DEFAULT_SCORING_CONFIG, normalizationMode: "pooled-minmax" },
    );
    const absolute = compositeScoreFromRaw(
      raw.cos,
      raw.maxsim,
      raw.rerank,
      pool,
      { ...DEFAULT_SCORING_CONFIG, normalizationMode: "absolute" },
    );
    expect(pooled).not.toBeCloseTo(absolute, 0);
  });

  it("clamps composite to [0, 100]", () => {
    const score = compositeScoreFromRaw(
      0.99,
      0.99,
      0.99,
      { cosine: [0], maxsim: [0] },
      {
        ...DEFAULT_SCORING_CONFIG,
        normalizationMode: "absolute",
        absoluteBounds: { cosine: [0, 1], maxsim: [0, 1] },
      },
    );
    expect(score).toBeLessThanOrEqual(100);
    expect(score).toBeGreaterThanOrEqual(0);
  });
});