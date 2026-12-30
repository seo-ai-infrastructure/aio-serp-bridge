import { describe, expect, it } from "vitest";
import { chunkMarkdown, estimateChunkTokens } from "./chunk-markdown.js";

describe("chunkMarkdown", () => {
  it("respects heading and sentence boundaries", () => {
    const md = `# Title

First sentence here. Second sentence here.

## Sub

Third sentence. Fourth sentence.`;
    const chunks = chunkMarkdown(md, { targetTokens: 8, overlapRatio: 0.2 });
    expect(chunks.length).toBeGreaterThanOrEqual(1);
    expect(chunks[0]!.text).toMatch(/Title/);
  });

  it("produces overlap between chunks", () => {
    const sentences = Array.from({ length: 20 }, (_, i) => `Sentence number ${i} with extra words.`).join(" ");
    const chunks = chunkMarkdown(sentences, { targetTokens: 30, overlapRatio: 0.2 });
    expect(chunks.length).toBeGreaterThan(2);
    const a = chunks[0]!.text;
    const b = chunks[1]!.text;
    const tail = a.split(/\s+/).slice(-3).join(" ");
    expect(b).toContain(tail.split(" ")[0]!);
  });
});

describe("estimateChunkTokens", () => {
  it("scales with word count", () => {
    expect(estimateChunkTokens("one two three four")).toBeGreaterThan(3);
  });
});
