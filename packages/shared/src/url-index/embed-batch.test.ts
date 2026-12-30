import { describe, expect, it } from "vitest";
import { vectorsFromEmbeddingResponse } from "./embed-parse.js";

describe("vectorsFromEmbeddingResponse", () => {
  it("uses data[i] per text row", () => {
    const vecs = vectorsFromEmbeddingResponse(
      { data: [[0.1, 0.2], [0.3, 0.4]] },
      2,
    );
    expect(vecs[0]).toEqual([0.1, 0.2]);
    expect(vecs[1]).toEqual([0.3, 0.4]);
  });

  it("does not treat whole data array as one vector", () => {
    const vecs = vectorsFromEmbeddingResponse(
      { data: [0.1, 0.2, 0.3, 0.4] },
      2,
      2,
    );
    expect(vecs[0]).toEqual([0.1, 0.2]);
    expect(vecs[1]).toEqual([0.3, 0.4]);
  });
});
