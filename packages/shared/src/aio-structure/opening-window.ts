export function tokenizeWords(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

export function firstNWords(text: string, n: number): { text: string; wordCount: number } {
  const words = tokenizeWords(text);
  const slice = words.slice(0, n);
  return { text: slice.join(" "), wordCount: slice.length };
}

export function concatPassageBodies(passages: { text: string }[]): string {
  return passages.map((p) => p.text.trim()).filter(Boolean).join("\n\n");
}

/** Cumulative word index where passage at `passageOrdinal` begins (0 = first passage). */
export function passageWordOffset(
  passages: { text: string; word_count?: number }[],
  passageOrdinal: number,
): number {
  let offset = 0;
  for (let i = 0; i < passages.length; i++) {
    if (i === passageOrdinal) return offset;
    const p = passages[i]!;
    const wc = p.word_count ?? tokenizeWords(p.text).length;
    offset += wc;
    offset += 1; /* paragraph break between passages */
  }
  return offset;
}

export function openingTextFromPassages(
  passages: { text: string }[],
  limit = 100,
): { text: string; wordCount: number; totalWords: number } {
  const full = concatPassageBodies(passages);
  const totalWords = tokenizeWords(full).length;
  const opening = firstNWords(full, limit);
  return { text: opening.text, wordCount: opening.wordCount, totalWords };
}