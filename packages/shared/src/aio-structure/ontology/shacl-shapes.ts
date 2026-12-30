import type { TypedFact, ValidationIssue } from "./types.js";

const PHONE_RE = /^\+?[\d\s().-]{7,20}$/;
const POSTAL_LINE =
  /\d{1,6}\s+[\w\s.'-]{2,60}(?:street|st|avenue|ave|road|rd|boulevard|blvd|drive|dr|lane|ln|way|court|ct)\b/i;

type ShapeRule = {
  type: string;
  required?: string[];
  recommended?: string[];
  formats?: Record<string, RegExp>;
};

const LOCAL_BUSINESS_SHAPE: ShapeRule = {
  type: "LocalBusiness",
  required: ["name"],
  recommended: ["telephone", "address", "areaServed", "url"],
  formats: {
    telephone: PHONE_RE,
    address: POSTAL_LINE,
  },
};

function factsForSubject(facts: TypedFact[], subjectId: string): TypedFact[] {
  return facts.filter((f) => f.subjectId === subjectId);
}

function hasProperty(facts: TypedFact[], property: string): boolean {
  return facts.some((f) => f.property === property);
}

export function validateOntologyShapes(facts: TypedFact[]): {
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
} {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const businessFacts = facts.filter((f) =>
    ["LocalBusiness", "Plumber", "Electrician", "HVACBusiness", "RoofingContractor"].includes(
      f.subjectType,
    ),
  );
  if (!businessFacts.length) {
    warnings.push({
      level: "warning",
      shape: "LocalBusiness",
      message: "No LocalBusiness-typed facts extracted from page text",
    });
    return { errors, warnings };
  }

  const subjectIds = [...new Set(businessFacts.map((f) => f.subjectId))];
  for (const sid of subjectIds) {
    const slice = factsForSubject(facts, sid);
    for (const prop of LOCAL_BUSINESS_SHAPE.required ?? []) {
      if (!hasProperty(slice, prop)) {
        errors.push({
          level: "error",
          shape: LOCAL_BUSINESS_SHAPE.type,
          property: prop,
          message: `Missing required schema.org property "${prop}" on LocalBusiness`,
        });
      }
    }
    for (const prop of LOCAL_BUSINESS_SHAPE.recommended ?? []) {
      if (!hasProperty(slice, prop)) {
        warnings.push({
          level: "warning",
          shape: LOCAL_BUSINESS_SHAPE.type,
          property: prop,
          message: `Recommended property "${prop}" not stated in page text`,
        });
      }
    }
    for (const f of slice) {
      const fmt = LOCAL_BUSINESS_SHAPE.formats?.[f.property];
      if (fmt && !fmt.test(f.object)) {
        warnings.push({
          level: "warning",
          shape: LOCAL_BUSINESS_SHAPE.type,
          property: f.property,
          message: `Value for "${f.property}" may not match expected format`,
          factId: f.id,
        });
      }
    }
  }
  return { errors, warnings };
}