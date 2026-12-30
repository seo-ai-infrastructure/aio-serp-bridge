import { createHash, timingSafeEqual } from "node:crypto";

/** Constant-time compare for shared secrets (length-normalized via SHA-256). */
export function secretsEqual(provided: string, expected: string): boolean {
  if (!expected) return false;
  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}