import { describe, expect, it } from "vitest";
import { secretsEqual } from "./secrets.js";

describe("secretsEqual", () => {
  it("matches identical secrets", () => {
    expect(secretsEqual("bridge-secret", "bridge-secret")).toBe(true);
  });

  it("rejects mismatched secrets", () => {
    expect(secretsEqual("wrong", "bridge-secret")).toBe(false);
  });

  it("rejects empty expected secret", () => {
    expect(secretsEqual("anything", "")).toBe(false);
  });
});