/** Strip markdown fences and parse JSON; optional single retry after repair. */

import { coerceLlmText } from "./workers-ai-response.js";

export function stripJsonFences(raw: string): string {
  let s = raw.trim();
  const fence = /^```(?:json)?\s*([\s\S]*?)```$/im.exec(s);
  if (fence) s = fence[1]!.trim();
  s = s.replace(/^```json\s*/i, "").replace(/```\s*$/i, "");
  return s.trim();
}

export function repairJsonText(s: string): string {
  let t = s.trim();
  // Trailing commas before } or ]
  t = t.replace(/,\s*([}\]])/g, "$1");
  // Sometimes models wrap list in extra text — grab first [ ... ] or { ... }
  if (!t.startsWith("{") && !t.startsWith("[")) {
    const obj = t.match(/\{[\s\S]*\}/);
    const arr = t.match(/\[[\s\S]*\]/);
    if (obj && (!arr || obj.index! <= (arr.index ?? 9999))) t = obj[0]!;
    else if (arr) t = arr[0]!;
  }
  return t;
}

export function parseLlmJson<T>(
  raw: unknown,
  retryRepair = true,
): { ok: true; value: T } | { ok: false; error: string } {
  if (raw !== null && typeof raw === "object") {
    return { ok: true, value: raw as T };
  }

  let text = typeof raw === "string" ? raw : coerceLlmText(raw);
  if (!text.trim()) {
    return { ok: false, error: "empty LLM response" };
  }

  const attempt = (s: string): T => JSON.parse(s) as T;
  try {
    return { ok: true, value: attempt(stripJsonFences(text)) };
  } catch (e1) {
    if (!retryRepair) {
      return {
        ok: false,
        error: e1 instanceof Error ? e1.message : String(e1),
      };
    }
    try {
      const repaired = repairJsonText(stripJsonFences(text));
      return { ok: true, value: attempt(repaired) };
    } catch (e2) {
      return {
        ok: false,
        error: e2 instanceof Error ? e2.message : String(e2),
      };
    }
  }
}
