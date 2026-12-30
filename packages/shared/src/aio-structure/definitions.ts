import type { DefinitionalSentence } from "./types.js";
import { firstNWords, tokenizeWords } from "./opening-window.js";

const IS_ARE =
  /^(.{2,80}?)\s+(is|are)\s+(?!just\b|also\b|not\b)(.{8,200}?)[.!?]?\s*$/i;
const PROVIDES_OFFERS =
  /^(.{2,80}?)\s+(provides|offer|offers)\s+(.{8,200}?)[.!?]?\s*$/i;

function classifyPattern(
  match: RegExpMatchArray,
): DefinitionalSentence["pattern"] {
  const verb = (match[2] ?? "").toLowerCase();
  if (verb === "is" || verb === "are") return verb === "are" ? "are" : "is";
  if (verb.startsWith("offer")) return "offers";
  if (verb === "provides") return "provides";
  return "other";
}

export function detectDefinitionalSentences(
  sentences: string[],
  openingLimit = 100,
): DefinitionalSentence[] {
  const openingWords = new Set<string>();
  const openingJoined = sentences.join(" ");
  const { text: openingText } = firstNWords(openingJoined, openingLimit);
  for (const w of tokenizeWords(openingText)) openingWords.add(w.toLowerCase());

  const out: DefinitionalSentence[] = [];
  for (const raw of sentences) {
    const text = raw.trim();
    if (text.length < 12) continue;
    let m = text.match(IS_ARE);
    let pattern: DefinitionalSentence["pattern"] = "other";
    if (m) {
      pattern = classifyPattern(m);
    } else {
      m = text.match(PROVIDES_OFFERS);
      if (m) pattern = classifyPattern(m);
    }
    if (!m) continue;
    const firstWord = tokenizeWords(text)[0]?.toLowerCase() ?? "";
    const inOpening = openingWords.has(firstWord) || openingText.includes(text.slice(0, 40));
    out.push({ text, pattern, inOpening });
  }
  return out;
}