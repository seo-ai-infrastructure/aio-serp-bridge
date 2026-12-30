import { describe, expect, it } from "vitest";
import { parseLlmJson, stripJsonFences } from "./json-parse.js";
import {
  coerceLlmText,
  getWorkersAiResponseBody,
} from "./workers-ai-response.js";

describe("stripJsonFences", () => {
  it("removes markdown code fences", () => {
    expect(stripJsonFences('```json\n{"a":1}\n```')).toBe('{"a":1}');
  });
});

describe("parseLlmJson", () => {
  it("parses clean JSON", () => {
    const r = parseLlmJson<{ queries: unknown[] }>('{"queries":[]}');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.queries).toEqual([]);
  });

  it("repairs trailing commas", () => {
    const r = parseLlmJson<{ x: number }>('{"x": 1,}');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.x).toBe(1);
  });

  it("extracts JSON from prose wrapper", () => {
    const r = parseLlmJson<number[]>("Here is the list:\n[1,2,3]\nThanks.");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toEqual([1, 2, 3]);
  });

  it("accepts an already-parsed JSON object (Workers AI json_schema)", () => {
    const obj = { queries: [{ query: "plumber", intent: "local" }] };
    const r = parseLlmJson<{ queries: unknown[] }>(obj);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toEqual(obj);
  });

  it("unwraps Workers AI run results via getWorkersAiResponseBody", () => {
    const payload = { queries: [] as unknown[] };
    const run = {
      response: payload,
      usage: { prompt_tokens: 1, completion_tokens: 2 },
    };
    const body = getWorkersAiResponseBody(run);
    expect(body).toEqual(payload);
    const r = parseLlmJson<{ queries: unknown[] }>(body);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toEqual(payload);
  });

  it("never throws trim errors for structured Workers AI output", () => {
    const run = () =>
      parseLlmJson<{ queries: unknown[] }>({ queries: [{ q: "x" }] });
    expect(run).not.toThrow();
    expect(run().ok).toBe(true);
  });
});

describe("workers AI helpers", () => {
  it("coerceLlmText stringifies objects", () => {
    expect(coerceLlmText({ summary: "hi" })).toBe('{"summary":"hi"}');
    expect(coerceLlmText("plain")).toBe("plain");
  });
});
