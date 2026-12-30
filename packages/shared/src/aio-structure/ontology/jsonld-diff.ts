import type { MarkupDiffResult, MarkupDiffItem, TypedFact } from "./types.js";

function normVal(property: string, v: string): string {
  const s = v.trim().toLowerCase();
  if (property === "telephone") return s.replace(/\D/g, "").slice(-10);
  return s.replace(/\s+/g, " ");
}

/** Normalize property aliases for markup vs text comparison. */
function canonicalProperty(property: string): string {
  if (property === "openingHours") return "openingHoursSpecification";
  return property;
}

function key(property: string, value: string): string {
  return `${canonicalProperty(property)}\0${normVal(property, value)}`;
}

export function diffTextFactsVsMarkup(
  textFacts: TypedFact[],
  markupFacts: TypedFact[],
): MarkupDiffResult {
  const textMap = new Map<string, MarkupDiffItem>();
  const markupMap = new Map<string, MarkupDiffItem>();

  for (const f of textFacts) {
    if (f.sourceSentence === "(JSON-LD)") continue;
    const k = key(f.property, f.object);
    textMap.set(k, {
      property: f.property,
      textValue: f.object,
      kind: "text_only",
    });
  }
  for (const f of markupFacts) {
    const k = key(f.property, f.object);
    markupMap.set(k, {
      property: f.property,
      textValue: f.object,
      markupValue: f.object,
      kind: "markup_only",
    });
  }

  const textNotInMarkup: MarkupDiffItem[] = [];
  const markupNotInText: MarkupDiffItem[] = [];
  const aligned: MarkupDiffItem[] = [];

  for (const [k, item] of textMap) {
    if (markupMap.has(k)) {
      aligned.push({
        ...item,
        markupValue: markupMap.get(k)!.textValue,
        kind: "aligned",
      });
      markupMap.delete(k);
    } else {
      textNotInMarkup.push(item);
    }
  }
  for (const item of markupMap.values()) {
    markupNotInText.push(item);
  }

  return { textNotInMarkup, markupNotInText, aligned };
}