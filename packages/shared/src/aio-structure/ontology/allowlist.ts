/** schema.org @type values we emit in supplemental JSON-LD for local businesses. */
export const ALLOWED_JSON_LD_TYPES = new Set([
  "LocalBusiness",
  "Plumber",
  "Electrician",
  "HVACBusiness",
  "RoofingContractor",
  "HomeAndConstructionBusiness",
  "ProfessionalService",
  "AutoRepair",
  "Locksmith",
  "PostalAddress",
  "GeoCoordinates",
  "OpeningHoursSpecification",
  "OfferCatalog",
  "Offer",
  "Service",
  "AggregateRating",
  "EducationalOccupationalCredential",
]);

/** LocalBusiness / Organization properties safe for Rich Results supplemental markup. */
export const ALLOWED_SCHEMA_ORG_PROPERTIES = new Set([
  "name",
  "legalName",
  "alternateName",
  "description",
  "url",
  "telephone",
  "email",
  "image",
  "logo",
  "priceRange",
  "address",
  "geo",
  "areaServed",
  "sameAs",
  "foundingDate",
  "hasCredential",
  "openingHoursSpecification",
  "aggregateRating",
  "hasOfferCatalog",
  "makesOffer",
]);

export function isAllowedSchemaOrgProperty(property: string): boolean {
  return ALLOWED_SCHEMA_ORG_PROPERTIES.has(property);
}

export function normalizeBusinessJsonLdType(type: string | undefined): string {
  const t = type?.trim() || "LocalBusiness";
  return ALLOWED_JSON_LD_TYPES.has(t) &&
    (t === "LocalBusiness" ||
      [
        "Plumber",
        "Electrician",
        "HVACBusiness",
        "RoofingContractor",
        "HomeAndConstructionBusiness",
        "ProfessionalService",
        "AutoRepair",
        "Locksmith",
      ].includes(t))
    ? t
    : "LocalBusiness";
}