import type { ForensicDossier } from "./types.js";

export const MOCK_FORENSIC_ID = "forensic_mock_demo";

export const MOCK_FORENSIC_DOSSIER: ForensicDossier = {
  meta: {
    query: "riverside personal injury lawyer",
    timestamp: new Date().toISOString(),
    url: "https://www.google.com/search?q=riverside+personal+injury+lawyer",
    totalClaimClusters: 3,
    targetDomain: "demo.example.com",
  },
  clusters: [
    {
      clusterIndex: 1,
      uuid: "icl-uuid-1",
      claimText:
        "Riverside car accident attorneys typically work on contingency, meaning no upfront legal fees.",
      visibleCitation: {
        label: "Acme Demo Law",
        url: "https://www.demo.example.com/practice/personal-injury-attorney-riverside",
        ping: null,
        ved: "ved1",
        hveid: "h1",
      },
      audit: {
        candidatePoolSize: 4,
        attributionMismatchFlag: false,
        apparentSupportingCandidate: "Matches Visible or Unresolved",
      },
      candidatePool: [
        {
          candidateIndex: "0",
          containerPrefix: "pfx",
          componentJsuid: "js-1",
          extracted: {
            title: "Acme Demo Law",
            snippet: "Riverside personal injury trial attorneys",
            url: "https://www.demo.example.com/practice/personal-injury-attorney-riverside",
            domain: "demo.example.com",
            mid: "/g/11b6_abc",
            coords: { lng: -104.99, lat: 39.74 },
            syntheticQuery: "acme demo law denver car accident",
          },
          observedNumericTriplet: {
            raw: [1_704_000_000_000, 12, 3],
            timestampMicroseconds: 1_704_000_000_000,
            parsedUtc: new Date(1_704_000_000).toISOString(),
            param2: 12,
            param3: 3,
          },
          attestationToken: {
            rawBase64: "SGVsbG8=",
            decoded: { field_1: 42 },
          },
        },
      ],
    },
    {
      clusterIndex: 2,
      uuid: "icl-uuid-2",
      claimText:
        "Colorado requires reporting accidents with injury or damage over $1,000.",
      visibleCitation: {
        label: "Colorado.gov",
        url: "https://www.colorado.gov/",
        ping: null,
        ved: "ved2",
        hveid: "h2",
      },
      audit: {
        candidatePoolSize: 2,
        attributionMismatchFlag: true,
        apparentSupportingCandidate: {
          title: "CDOT Crash Reporting",
          url: "https://www.codot.gov/",
          index: "1",
        },
      },
      candidatePool: [
        {
          candidateIndex: "1",
          extracted: {
            title: "CDOT Crash Reporting",
            snippet: "Report collisions in Colorado",
            url: "https://www.codot.gov/",
            domain: "codot.gov",
            mid: null,
            coords: null,
            syntheticQuery: "colorado accident report threshold",
          },
          attestationToken: { rawBase64: null, decoded: null },
        },
      ],
    },
    {
      clusterIndex: 3,
      uuid: "icl-uuid-3",
      claimText: "Statute of limitations for injury claims is generally three years.",
      visibleCitation: {
        label: "Nolo",
        url: "https://www.nolo.com/",
        ping: null,
        ved: "ved3",
        hveid: "h3",
      },
      audit: {
        candidatePoolSize: 0,
        attributionMismatchFlag: false,
        apparentSupportingCandidate: "Matches Visible or Unresolved",
      },
      candidatePool: [],
    },
  ],
};
