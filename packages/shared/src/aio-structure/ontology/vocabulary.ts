/** schema.org types we emit for local-business pages. */
export const LOCAL_BUSINESS_TYPES = [
  "LocalBusiness",
  "Plumber",
  "Electrician",
  "HVACBusiness",
  "RoofingContractor",
  "HomeAndConstructionBusiness",
  "ProfessionalService",
  "AutoRepair",
  "Locksmith",
] as const;

export type SchemaOrgBusinessType = (typeof LOCAL_BUSINESS_TYPES)[number];

export const SCHEMA_ORG_CONTEXT = "https://schema.org";

/** Predicate / phrase hints → schema.org property on LocalBusiness or related types. */
export const PREDICATE_TO_SCHEMA_PROPERTY: Record<string, string> = {
  isNamed: "name",
  named: "name",
  legalName: "legalName",
  hasPhone: "telephone",
  contactPhone: "telephone",
  locatedAt: "address",
  hasAddress: "address",
  locatedIn: "areaServed",
  operatesIn: "areaServed",
  servesArea: "areaServed",
  providesService: "makesOffer",
  offersService: "makesOffer",
  hasService: "hasOfferCatalog",
  offers: "makesOffer",
  openHours: "openingHoursSpecification",
  operatesHours: "openingHoursSpecification",
  hasRating: "aggregateRating",
  ratedScore: "aggregateRating",
  priceRange: "priceRange",
  isA: "description",
  licensedIn: "hasCredential",
  isLicensedIn: "hasCredential",
  hasLicense: "hasCredential",
  foundedYear: "foundingDate",
  foundingYear: "foundingDate",
  founded: "foundingDate",
  serves: "areaServed",
  serviceArea: "areaServed",
};

export const SCHEMA_PROPERTY_LABELS: Record<string, string> = {
  name: "name",
  telephone: "telephone",
  address: "address",
  areaServed: "areaServed",
  makesOffer: "makesOffer",
  hasOfferCatalog: "hasOfferCatalog",
  openingHoursSpecification: "openingHoursSpecification",
  aggregateRating: "aggregateRating",
  priceRange: "priceRange",
  sameAs: "sameAs",
  hasCredential: "hasCredential",
  geo: "geo",
  description: "description",
  url: "url",
};