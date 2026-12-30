import { describe, expect, it } from "vitest";
import { optimizeV1RequestSchema } from "./optimize-schema.js";

describe("optimizeV1RequestSchema", () => {
  it("accepts webpage_content with defaults", () => {
    const r = optimizeV1RequestSchema.parse({
      webpage_content: "Hello world",
    });
    expect(r.score_threshold).toBe(88);
    expect(r.max_attempts).toBe(3);
  });

  it("rejects empty body", () => {
    expect(() => optimizeV1RequestSchema.parse({})).toThrow();
  });
});
