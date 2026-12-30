import type { ExtractedTriple } from "../triples.js";

const VERB_MAP: [RegExp, string][] = [
  [/\b(offers?|provides?)\b/i, "offers"],
  [/\b(serves?|services?)\b/i, "serves"],
  [/\b(located in|based in)\b/i, "locatedIn"],
  [/\b(call|phone|contact)\b/i, "contactPhone"],
  [/\b(open|available)\b/i, "operatesHours"],
];

/** Lightweight SVO extraction when Workers AI is unavailable. */
export function heuristicExtractFacts(
  text: string,
  businessHint: string,
): ExtractedTriple[] {
  const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [text];
  const subjectDefault = businessHint.trim() || "Business";
  const facts: ExtractedTriple[] = [];

  for (const raw of sentences) {
    const s = raw.trim();
    if (s.length < 15) continue;
    for (const [re, predicate] of VERB_MAP) {
      const m = s.match(re);
      if (!m || m.index === undefined) continue;
      const before = s.slice(0, m.index).trim();
      const after = s.slice(m.index + m[0].length).trim().replace(/[.!?]+$/, "");
      const subject =
        before.length >= 2 && before.length <= 80
          ? before.replace(/^(we|our company|the company)\b/i, subjectDefault)
          : subjectDefault;
      if (after.length >= 3 && after.length <= 160) {
        facts.push({ subject, predicate, object: after });
      }
      break;
    }
    const isMatch = s.match(/^(.{2,60}?)\s+(is|are)\s+(.{3,120}?)[.!?]?\s*$/i);
    if (isMatch) {
      facts.push({
        subject: isMatch[1]!.trim(),
        predicate: "isA",
        object: isMatch[3]!.trim(),
      });
    }
  }

  const seen = new Set<string>();
  return facts.filter((f) => {
    const k = `${f.subject}|${f.predicate}|${f.object}`.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}