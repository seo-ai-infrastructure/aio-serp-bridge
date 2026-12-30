/** Normalize Cloudflare Workers AI `env.AI.run()` payloads for JSON/text consumers. */

/** Extract the `response` field from a Workers AI run result (identity if absent). */
export function getWorkersAiResponseBody(result: unknown): unknown {
  if (result !== null && typeof result === "object" && "response" in result) {
    return (result as { response?: unknown }).response;
  }
  return result;
}

/** Best-effort string form for logging, retries, or legacy string-only parsers. */
export function coerceLlmText(raw: unknown): string {
  if (raw === null || raw === undefined) return "";
  if (typeof raw === "string") return raw;
  try {
    return JSON.stringify(raw);
  } catch {
    return String(raw);
  }
}