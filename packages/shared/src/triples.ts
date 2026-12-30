export interface ExtractedTriple {
  subject: string;
  predicate: string;
  object: string;
  confidence?: number;
}

const PRONOUN_SUBJECTS = new Set([
  "we",
  "our",
  "us",
  "they",
  "their",
  "them",
  "it",
  "its",
  "you",
  "your",
]);

export type EntityGroundingFlag = "anchored" | "pronoun_subject";

export function entityGroundingFlag(subject: string): EntityGroundingFlag {
  const normalized = subject.trim().toLowerCase().replace(/[^a-z]/g, "");
  if (PRONOUN_SUBJECTS.has(normalized)) return "pronoun_subject";
  const firstWord = subject.trim().split(/\s+/)[0]?.toLowerCase() ?? "";
  if (PRONOUN_SUBJECTS.has(firstWord.replace(/[^a-z]/g, ""))) {
    return "pronoun_subject";
  }
  return "anchored";
}

/** LocalBusiness JSON-LD fields we compare against extracted triples. */
export const SCHEMA_PREDICATE_MAP: Record<string, string[]> = {
  areaServed: ["operatesIn", "servesArea", "locatedIn"],
  hasOfferCatalog: ["providesService", "offersService", "hasService"],
  priceRange: ["chargesRate", "priceRange", "acceptsPayment"],
  name: ["named", "isNamed", "legalName"],
  telephone: ["hasPhone", "contactPhone"],
  address: ["locatedAt", "hasAddress"],
  openingHours: ["openHours", "operatesHours"],
  aggregateRating: ["hasRating", "ratedScore"],
};

export interface SchemaAlignmentResult {
  matched: { schemaField: string; predicate: string; triple: ExtractedTriple }[];
  missingFromSchema: { predicate: string; triple: ExtractedTriple }[];
  missingFromText: { schemaField: string; hint: string }[];
}

export function alignTriplesToSchema(
  triples: ExtractedTriple[],
  jsonLd: Record<string, unknown> | null,
): SchemaAlignmentResult {
  const matched: SchemaAlignmentResult["matched"] = [];
  const missingFromSchema: SchemaAlignmentResult["missingFromSchema"] = [];
  const missingFromText: SchemaAlignmentResult["missingFromText"] = [];

  const predicatesInText = new Set(triples.map((t) => t.predicate));
  const schemaFieldsPresent = new Set<string>();

  if (jsonLd) {
    for (const field of Object.keys(SCHEMA_PREDICATE_MAP)) {
      if (jsonLd[field] !== undefined && jsonLd[field] !== null) {
        schemaFieldsPresent.add(field);
      }
    }
  }

  for (const triple of triples) {
    let found = false;
    for (const [schemaField, preds] of Object.entries(SCHEMA_PREDICATE_MAP)) {
      if (preds.includes(triple.predicate)) {
        if (schemaFieldsPresent.has(schemaField)) {
          matched.push({ schemaField, predicate: triple.predicate, triple });
        } else {
          missingFromSchema.push({ predicate: triple.predicate, triple });
        }
        found = true;
        break;
      }
    }
    if (!found && SCHEMA_PREDICATE_MAP[triple.predicate as keyof typeof SCHEMA_PREDICATE_MAP]) {
      missingFromSchema.push({ predicate: triple.predicate, triple });
    }
  }

  if (jsonLd) {
    for (const field of Object.keys(SCHEMA_PREDICATE_MAP)) {
      if (jsonLd[field] !== undefined && jsonLd[field] !== null) {
        const preds = SCHEMA_PREDICATE_MAP[field]!;
        const hasMatch = preds.some((p) => predicatesInText.has(p));
        if (!hasMatch) {
          missingFromText.push({
            schemaField: field,
            hint: `Schema declares ${field} but no ${preds.join("/")} triple in copy`,
          });
        }
      }
    }
  }

  return { matched, missingFromSchema, missingFromText };
}

export function tripleDensity(tripleCount: number, wordCount: number): number {
  if (wordCount <= 0) return 0;
  return (tripleCount / wordCount) * 100;
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.split(/\s+/).length * 1.3);
}

export function chunkTextForTriples(
  text: string,
  minTokens = 256,
  maxTokens = 512,
): string[] {
  const paragraphs = text.split(/\n\n+/).filter((p) => p.trim());
  const chunks: string[] = [];
  let buf = "";
  let bufTokens = 0;

  const flush = () => {
    if (buf.trim()) chunks.push(buf.trim());
    buf = "";
    bufTokens = 0;
  };

  for (const para of paragraphs) {
    const pt = estimateTokens(para);
    if (pt > maxTokens) {
      flush();
      const sentences = para.match(/[^.!?]+[.!?]+/g) ?? [para];
      let sb = "";
      let st = 0;
      for (const s of sentences) {
        const t = estimateTokens(s);
        if (st + t > maxTokens && sb) {
          chunks.push(sb.trim());
          sb = s;
          st = t;
        } else {
          sb += (sb ? " " : "") + s;
          st += t;
        }
      }
      if (sb.trim()) chunks.push(sb.trim());
      continue;
    }
    if (bufTokens + pt > maxTokens && bufTokens >= minTokens) {
      flush();
    }
    buf += (buf ? "\n\n" : "") + para;
    bufTokens += pt;
  }
  flush();
  return chunks.length ? chunks : [text];
}

/** Parse Workers AI triple extraction output (JSON string or structured object). */
export function parseTripleExtractionLlmResponse(
  resp: unknown,
): ExtractedTriple[] {
  if (resp && typeof resp === "object" && !Array.isArray(resp)) {
    const t = (resp as { triples?: ExtractedTriple[] }).triples;
    return Array.isArray(t) ? t : [];
  }
  const raw = typeof resp === "string" ? resp : "";
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as { triples?: ExtractedTriple[] };
    return parsed.triples ?? [];
  } catch {
    const match = raw.match(/\{[\s\S]*"triples"[\s\S]*\}/);
    if (!match) return [];
    try {
      const parsed = JSON.parse(match[0]) as { triples?: ExtractedTriple[] };
      return parsed.triples ?? [];
    } catch {
      return [];
    }
  }
}
