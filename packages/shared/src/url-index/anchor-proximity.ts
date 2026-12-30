export type AnchorProximityStatus = "PASSED" | "DEGRADED" | "MISSING";

export interface AnchorProximityResult {
  status: AnchorProximityStatus;
  drift: number | null;
  missingAnchors: string[];
  finalScore: number;
  vectorScore: number;
  windowStart: number | null;
  windowEnd: number | null;
  /** Inclusive token indices in `tokens` array */
  windowTokenStart: number | null;
  windowTokenEnd: number | null;
}

/** Word tokens; keeps currency-like `$5000` as one token. */
export function tokenizeForAnchors(text: string): string[] {
  const normalized = text.toLowerCase();
  const matches = normalized.match(/[$]?[\w]+(?:'[\w]+)?/g);
  return matches ?? [];
}

function anchorTokens(anchor: string): string[] {
  return tokenizeForAnchors(anchor);
}

function findOccurrenceStarts(
  tokens: string[],
  anchorToks: string[],
): number[] {
  if (!anchorToks.length) return [];
  const starts: number[] = [];
  for (let i = 0; i <= tokens.length - anchorToks.length; i++) {
    let ok = true;
    for (let j = 0; j < anchorToks.length; j++) {
      if (tokens[i + j] !== anchorToks[j]) {
        ok = false;
        break;
      }
    }
    if (ok) starts.push(i);
  }
  return starts;
}

type Occurrence = { start: number; end: number };

function occurrencesForAnchor(
  tokens: string[],
  anchor: string,
): Occurrence[] {
  const at = anchorTokens(anchor);
  if (!at.length) return [];
  return findOccurrenceStarts(tokens, at).map((start) => ({
    start,
    end: start + at.length - 1,
  }));
}

function minimalWindow(
  perAnchor: Occurrence[][],
): { start: number; end: number } | null {
  if (perAnchor.some((o) => o.length === 0)) return null;
  let bestStart = 0;
  let bestEnd = 0;
  let bestSize = Number.POSITIVE_INFINITY;
  let found = false;
  const pick = (depth: number, picks: Occurrence[]): void => {
    if (depth === perAnchor.length) {
      const start = Math.min(...picks.map((p) => p.start));
      const end = Math.max(...picks.map((p) => p.end));
      const size = end - start + 1;
      if (!found || size < bestSize) {
        found = true;
        bestStart = start;
        bestEnd = end;
        bestSize = size;
      }
      return;
    }
    for (const occ of perAnchor[depth]!) {
      pick(depth + 1, [...picks, occ]);
    }
  };
  pick(0, []);
  return found ? { start: bestStart, end: bestEnd } : null;
}

export function computeAnchorProximity(
  text: string,
  anchors: string[],
  vectorScore: number,
  driftWindow: number,
  penalty: number,
): AnchorProximityResult {
  const cleaned = anchors.map((a) => a.trim()).filter(Boolean);
  if (!cleaned.length) {
    return {
      status: "PASSED",
      drift: null,
      missingAnchors: [],
      finalScore: vectorScore,
      vectorScore,
      windowStart: null,
      windowEnd: null,
      windowTokenStart: null,
      windowTokenEnd: null,
    };
  }

  const tokens = tokenizeForAnchors(text);
  const perAnchor = cleaned.map((a) => occurrencesForAnchor(tokens, a));
  const missingAnchors = cleaned.filter((_, i) => perAnchor[i]!.length === 0);
  if (missingAnchors.length) {
    return {
      status: "MISSING",
      drift: null,
      missingAnchors,
      finalScore: 0,
      vectorScore,
      windowStart: null,
      windowEnd: null,
      windowTokenStart: null,
      windowTokenEnd: null,
    };
  }

  const win = minimalWindow(perAnchor)!;
  const drift = win.end - win.start + 1;
  if (drift > driftWindow) {
    return {
      status: "DEGRADED",
      drift,
      missingAnchors: [],
      finalScore: vectorScore * penalty,
      vectorScore,
      windowStart: win.start,
      windowEnd: win.end,
      windowTokenStart: win.start,
      windowTokenEnd: win.end,
    };
  }

  return {
    status: "PASSED",
    drift,
    missingAnchors: [],
    finalScore: vectorScore,
    vectorScore,
    windowStart: win.start,
    windowEnd: win.end,
    windowTokenStart: win.start,
    windowTokenEnd: win.end,
  };
}

/** Highlight anchor window in snippet (token-space approximation). */
export function highlightAnchorWindow(
  text: string,
  windowTokenStart: number | null,
  windowTokenEnd: number | null,
): { before: string; highlight: string; after: string } {
  if (windowTokenStart == null || windowTokenEnd == null) {
    return { before: text, highlight: "", after: "" };
  }
  const tokens = tokenizeForAnchors(text);
  if (!tokens.length) return { before: text, highlight: "", after: "" };
  const slice = tokens.slice(windowTokenStart, windowTokenEnd + 1);
  const highlight = slice.join(" ");
  const idx = text.toLowerCase().indexOf(highlight.slice(0, 40));
  if (idx < 0) {
    return { before: text.slice(0, 120), highlight: highlight.slice(0, 80), after: text.slice(120) };
  }
  return {
    before: text.slice(0, idx),
    highlight: text.slice(idx, idx + highlight.length + 20),
    after: text.slice(idx + highlight.length + 20),
  };
}
