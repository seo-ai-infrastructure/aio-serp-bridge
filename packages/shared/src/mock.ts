import type {
  HistoryEntry,
  PassageScore,
  RewriteRow,
  RunOverview,
  SchemaAudit,
  SentenceRow,
  TripleRow,
} from "./types.js";
import { buildClientReportPayload, DEFAULT_REPORT_BRANDING } from "./reporting/client-report.js";

export const MOCK_RUN_ID = "run_mock_demo";
export const MOCK_PAGE_ID = "page_mock_demo";

const URL =
  "https://www.demo.example.com/practice/personal-injury-attorney-riverside";

export const MOCK_OVERVIEW: RunOverview = {
  id: MOCK_RUN_ID,
  pageId: MOCK_PAGE_ID,
  url: URL,
  title: "Riverside Personal Injury Attorney | Acme Demo Law",
  status: "complete",
  overallScore: 72,
  queries: [
    "riverside personal injury lawyer",
    "how much does a car accident attorney cost in colorado",
    "what to do after a car accident in riverside",
    "colorado statute of limitations personal injury",
    "uninsured motorist claim colorado",
  ],
  queryScores: {
    "riverside personal injury lawyer": 81,
    "how much does a car accident attorney cost in colorado": 68,
    "what to do after a car accident in riverside": 74,
    "colorado statute of limitations personal injury": 63,
    "uninsured motorist claim colorado": 71,
  },
  bestPassageByQuery: {
    "riverside personal injury lawyer": { passageId: "p1", idx: 0, score: 81 },
    "how much does a car accident attorney cost in colorado": {
      passageId: "p4",
      idx: 3,
      score: 68,
    },
    "what to do after a car accident in riverside": {
      passageId: "p2",
      idx: 1,
      score: 74,
    },
    "colorado statute of limitations personal injury": {
      passageId: "p5",
      idx: 4,
      score: 63,
    },
    "uninsured motorist claim colorado": { passageId: "p3", idx: 2, score: 71 },
  },
  fillerCount: 7,
  tripleCount: 18,
  createdAt: new Date(Date.now() - 3600000).toISOString(),
};

export const MOCK_PASSAGES: PassageScore[] = [
  {
    passageId: "p1",
    idx: 0,
    headingPath: "H1 > Riverside Personal Injury Attorney",
    text: "Acme Demo Law represents injured drivers throughout Riverside and the Front Range. Our attorneys have recovered over $48 million for car accident victims since 2009.",
    wordCount: 28,
    query: "riverside personal injury lawyer",
    cosine: 0.89,
    maxsim: 0.82,
    rerank: 0.91,
    composite: 81,
  },
  {
    passageId: "p2",
    idx: 1,
    headingPath: "H2 > After a Crash",
    text: "Call 911, document the scene with photos, exchange insurance information, and seek medical care within 72 hours. Colorado requires reporting accidents with injury or damage over $1,000.",
    wordCount: 32,
    query: "what to do after a car accident in riverside",
    cosine: 0.85,
    maxsim: 0.78,
    rerank: 0.84,
    composite: 74,
  },
  {
    passageId: "p3",
    idx: 2,
    headingPath: "H2 > Uninsured Motorist Coverage",
    text: "Acme Demo Law files uninsured and underinsured motorist claims when the at-fault driver lacks adequate coverage. Colorado UM/UIM policies must match liability limits unless rejected in writing.",
    wordCount: 30,
    query: "uninsured motorist claim colorado",
    cosine: 0.83,
    maxsim: 0.76,
    rerank: 0.8,
    composite: 71,
  },
  {
    passageId: "p4",
    idx: 3,
    headingPath: "H2 > Fees",
    text: "We work on contingency: you pay no attorney fees unless we win your case. Typical contingency fees range from 33% to 40% of the settlement after costs.",
    wordCount: 29,
    query: "how much does a car accident attorney cost in colorado",
    cosine: 0.79,
    maxsim: 0.71,
    rerank: 0.77,
    composite: 68,
  },
  {
    passageId: "p5",
    idx: 4,
    headingPath: "H2 > Deadlines",
    text: "Colorado's statute of limitations for most personal injury claims is three years from the date of injury. Missing this deadline can bar recovery entirely.",
    wordCount: 26,
    query: "colorado statute of limitations personal injury",
    cosine: 0.81,
    maxsim: 0.69,
    rerank: 0.72,
    composite: 63,
  },
  {
    passageId: "p6",
    idx: 5,
    headingPath: "H2 > Why Choose Us",
    text: "We are proud to provide world-class service and committed to excellence for every client who walks through our doors.",
    wordCount: 20,
    query: "riverside personal injury lawyer",
    cosine: 0.42,
    maxsim: 0.38,
    rerank: 0.35,
    composite: 28,
  },
];

export const MOCK_SENTENCES: SentenceRow[] = [
  {
    id: "s1",
    passageId: "p6",
    idx: 0,
    text: "We are proud to provide world-class service and committed to excellence for every client who walks through our doors.",
    fillerScore: 0.88,
    isFiller: true,
  },
];

export const MOCK_TRIPLES: TripleRow[] = [
  {
    id: "t1",
    runId: MOCK_RUN_ID,
    passageId: "p1",
    subject: "Acme Demo Law",
    predicate: "operatesIn",
    object: "Denver",
    confidence: 0.94,
    kgId: "/m/02cl1",
    kgName: "Denver",
    kgScore: 0.92,
    kgStatus: "matched",
    entityGrounding: "anchored",
    sourceSentence:
      "Acme Demo Law represents injured drivers throughout Riverside and the Front Range.",
  },
  {
    id: "t2",
    runId: MOCK_RUN_ID,
    passageId: "p1",
    subject: "Acme Demo Law",
    predicate: "providesService",
    object: "car accident representation",
    confidence: 0.91,
    kgId: null,
    kgName: null,
    kgScore: null,
    kgStatus: "none",
    entityGrounding: "anchored",
  },
  {
    id: "t3",
    runId: MOCK_RUN_ID,
    passageId: "p4",
    subject: "We",
    predicate: "chargesRate",
    object: "33% to 40% contingency fee",
    confidence: 0.72,
    kgId: null,
    kgName: null,
    kgScore: null,
    kgStatus: "none",
    entityGrounding: "pronoun_subject",
    sourceSentence:
      "We work on contingency: you pay no attorney fees unless we win your case.",
  },
  {
    id: "t4",
    runId: MOCK_RUN_ID,
    passageId: "p5",
    subject: "Colorado",
    predicate: "hasLimit",
    object: "three year personal injury statute of limitations",
    confidence: 0.89,
    kgId: "/m/01n4w",
    kgName: "Colorado",
    kgScore: 0.88,
    kgStatus: "matched",
    entityGrounding: "anchored",
  },
];

export const MOCK_REWRITES: RewriteRow[] = [
  {
    id: "r1",
    runId: MOCK_RUN_ID,
    passageId: "p6",
    query: "riverside personal injury lawyer",
    original:
      "We are proud to provide world-class service and committed to excellence for every client who walks through our doors.",
    rewritten:
      "Acme Demo Law employs six trial attorneys licensed in Colorado who handle car accident claims in Riverside County courts.",
    beforeComposite: 28,
    afterComposite: 76,
    delta: 48,
    accepted: false,
    attemptCount: 2,
    attempts: [
      { attempt: 1, composite: 71, newFrontTripleCount: 1, entitiesAfter: 5 },
      { attempt: 2, composite: 76, newFrontTripleCount: 2, entitiesAfter: 7 },
    ],
    addedTriples: [
      {
        subject: "Acme Demo Law",
        predicate: "employs",
        object: "six trial attorneys",
      },
    ],
    addedEntities: [{ name: "Riverside County courts" }],
    entitiesBefore: 4,
    entitiesAfter: 7,
    frontLead:
      "Acme Demo Law employs six trial attorneys licensed in Colorado.",
    newFrontTripleCount: 2,
  },
  {
    id: "r2",
    runId: MOCK_RUN_ID,
    passageId: "p4",
    query: "how much does a car accident attorney cost in colorado",
    original:
      "We work on contingency: you pay no attorney fees unless we win your case. Typical contingency fees range from 33% to 40% of the settlement after costs.",
    rewritten:
      "Acme Demo Law charges a contingency fee of 33% to 40% of settlement proceeds; clients pay $0 upfront attorney fees.",
    beforeComposite: 68,
    afterComposite: 79,
    delta: 11,
    accepted: true,
  },
];

export const MOCK_HISTORY: HistoryEntry[] = [
  {
    runId: MOCK_RUN_ID,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    overallScore: 72,
    queries: MOCK_OVERVIEW.queries,
  },
  {
    runId: "run_mock_prev",
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    overallScore: 64,
    queries: MOCK_OVERVIEW.queries.slice(0, 3),
  },
  {
    runId: "run_mock_prev2",
    createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    overallScore: 58,
    queries: MOCK_OVERVIEW.queries.slice(0, 3),
  },
];

export const MOCK_SCHEMA_AUDIT: SchemaAudit = {
  jsonLd: {
    "@type": "LegalService",
    name: "Acme Demo Law",
    areaServed: "Riverside, CA",
    priceRange: "$$",
    telephone: "+1-303-555-0142",
  },
  alignment: {
    matched: [
      { schemaField: "areaServed", predicate: "operatesIn" },
      { schemaField: "name", predicate: "providesService" },
    ],
    missingFromSchema: [
      {
        predicate: "chargesRate",
        subject: "We",
        object: "33% to 40% contingency fee",
      },
    ],
    missingFromText: [
      {
        schemaField: "telephone",
        hint: "Schema declares telephone but no hasPhone/contactPhone triple in copy",
      },
      {
        schemaField: "priceRange",
        hint: "Schema declares priceRange but no chargesRate/priceRange triple in copy",
      },
    ],
  },
};

/** Matrix: queries × passages composite scores for heatmap */
export function mockHeatmapMatrix(): {
  queries: string[];
  passages: { id: string; idx: number; label: string }[];
  cells: { query: string; passageId: string; composite: number; cosine: number; maxsim: number; rerank: number }[];
} {
  const queries = MOCK_OVERVIEW.queries;
  const passages = MOCK_PASSAGES.map((p) => ({
    id: p.passageId,
    idx: p.idx,
    label: p.headingPath.split(">").pop()?.trim() ?? `Passage ${p.idx + 1}`,
  }));
  const cells: {
    query: string;
    passageId: string;
    composite: number;
    cosine: number;
    maxsim: number;
    rerank: number;
  }[] = [];
  for (const q of queries) {
    for (const p of MOCK_PASSAGES) {
      const base = MOCK_OVERVIEW.queryScores[q] ?? 50;
      const jitter = ((p.idx * 7 + q.length * 3) % 23) - 11;
      const composite = Math.max(20, Math.min(95, base + jitter - p.idx * 2));
      cells.push({
        query: q,
        passageId: p.passageId,
        composite,
        cosine: composite / 100 + 0.05,
        maxsim: composite / 100 - 0.03,
        rerank: composite / 100 + 0.02,
      });
    }
  }
  return { queries, passages, cells };
}

export const MOCK_STRUCTURE_AUDIT = {
  scoringVersion: "v2",
  openingWordCount: 100,
  totalWordCount: 1240,
  answerFirst: [
    {
      query: "riverside personal injury lawyer",
      openingScore: 58,
      bestPassageScore: 81,
      pass: false,
      bestPassageIdx: 2,
      bestPassageWordOffset: 186,
    },
  ],
  definitions: {
    count: 2,
    examples: [
      {
        text: "Acme Demo Law is a personal injury firm serving Riverside County.",
        pattern: "is" as const,
        inOpening: true,
      },
    ],
    hasDefinitionInOpening: true,
    flaggedNone: false,
  },
  entityDensity: {
    entities: [
      { name: "Acme Demo Law", category: "brand" as const },
      { name: "Riverside", category: "location" as const },
      { name: "(951) 555-0199", category: "phone" as const },
    ],
    per100Words: 4.2,
    competitors: [
      {
        url: "https://competitor.example.com",
        per100Words: 5.8,
        entities: [{ name: "Competitor LLP", category: "brand" as const }],
      },
    ],
    missingFromPage: [
      {
        name: "BBB Accredited",
        category: "credential" as const,
        seenOn: ["https://competitor.example.com"],
      },
    ],
  },
  facts: {
    facts: [
      {
        subject: "Acme Demo Law",
        predicate: "hasPhone",
        object: "(951) 555-0199",
      },
    ],
    source: "mixed" as const,
    missingVsCompetitors: [],
    ontology: {
      facts: [
        {
          id: "f1",
          subjectId: "brand:acmedemo",
          subjectLabel: "Acme Demo Law",
          subjectType: "LocalBusiness" as const,
          property: "name",
          object: "Acme Demo Law",
          sourceSentence: "Acme Demo Law is a personal injury firm serving Riverside County.",
        },
        {
          id: "f2",
          subjectId: "brand:acmedemo",
          subjectLabel: "Acme Demo Law",
          subjectType: "LocalBusiness" as const,
          property: "telephone",
          object: "(951) 555-0199",
          sourceSentence: "Call (951) 555-0199 for a free consultation.",
        },
      ],
      entities: [
        {
          id: "brand:acmedemo",
          canonicalLabel: "Acme Demo Law",
          types: ["LocalBusiness"],
          aliases: ["Acme Demo Law"],
        },
      ],
      validation: {
        errors: [],
        warnings: [
          {
            level: "warning" as const,
            shape: "LocalBusiness",
            property: "address",
            message: 'Recommended property "address" not stated in page text',
          },
        ],
      },
      markupDiff: {
        textNotInMarkup: [
          {
            property: "telephone",
            textValue: "(951) 555-0199",
            kind: "text_only" as const,
          },
        ],
        markupNotInText: [],
        aligned: [
          {
            property: "name",
            textValue: "Acme Demo Law",
            markupValue: "Acme Demo Law",
            kind: "aligned" as const,
          },
        ],
      },
      suggestedJsonLd: `{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "Acme Demo Law",
  "telephone": "(951) 555-0199"
}`,
      competitorGaps: [
        {
          property: "areaServed",
          exampleObject: "Corona, CA",
          seenOn: ["https://competitor.example.com"],
        },
      ],
      source: "mixed" as const,
    },
  },
  bluf: {
    summary:
      "Acme Demo Law is a Riverside personal injury attorney team focused on car accident and uninsured motorist claims. Call (951) 555-0199 for a free consultation.",
    wordCount: 28,
    beforeComposite: 58,
    afterComposite: 76,
    delta: 18,
    query: "riverside personal injury lawyer",
    warnings: [],
    numericViolations: [],
  },
};

export const MOCK_REPORT_BRANDING = {
  ...DEFAULT_REPORT_BRANDING,
  agencyName: "Summit Local SEO",
  primaryColor: "#5b4fe8",
  accentColor: "#10b981",
  footerText: "Prepared by Summit Local SEO · Confidential client report",
};

export const MOCK_CLIENT_REPORT = buildClientReportPayload({
  runId: MOCK_RUN_ID,
  url: MOCK_OVERVIEW.url,
  title: MOCK_OVERVIEW.title ?? null,
  domain: "demo.example.com",
  clientLabel: "Acme Demo Law",
  overallScore: MOCK_OVERVIEW.overallScore,
  scoringVersion: "v2",
  queryResults: MOCK_OVERVIEW.queries.map((q) => ({
    query: q,
    score: MOCK_OVERVIEW.queryScores[q] ?? 0,
    bestPassageIdx: MOCK_OVERVIEW.bestPassageByQuery[q]?.idx ?? 0,
  })),
  competitors: [
    { url: "https://competitor-law.com/car-accidents", overallScore: 81, status: "complete" },
    { url: "https://rival-injury.com/riverside", overallScore: 74, status: "complete" },
  ],
  structure: MOCK_STRUCTURE_AUDIT,
  schemaFromKv: MOCK_SCHEMA_AUDIT.jsonLd,
  rewrites: [
    ...MOCK_REWRITES.map((r) => ({
      id: r.id,
      query: r.query,
      original: r.original,
      rewritten: r.rewritten,
      beforeComposite: r.beforeComposite,
      afterComposite: r.afterComposite,
      delta: r.delta,
      accepted: r.accepted,
    })),
    {
      id: "r3",
      query: "what to do after a car accident in riverside",
      original: "Call us anytime for a free consultation.",
      rewritten: "Call us anytime for a free consultation.",
      beforeComposite: 61,
      afterComposite: 61,
      delta: 0,
      accepted: false,
    },
    {
      id: "r4",
      query: "colorado statute of limitations personal injury",
      original: "Our team is ready to help.",
      rewritten: "Contact the office.",
      beforeComposite: 54,
      afterComposite: 51.5,
      delta: -2.5,
      accepted: false,
    },
  ],
  branding: MOCK_REPORT_BRANDING,
});

export const MOCK_DASHBOARD = {
  kpis: {
    totalRuns: 12,
    completeRuns: 10,
    avgAioReadinessScore: 67.4,
    answerFirstPassRate: 42.5,
    answerFirstPassCount: 17,
    answerFirstTotal: 40,
    schemaGapCount: 28,
    rewritesReady: 14,
    avgRewriteLift: 9.2,
    creditsUsed: 38,
  },
  trends: [
    { date: "2025-11-28", avgScore: 61.2, runCount: 2 },
    { date: "2025-12-04", avgScore: 64.8, runCount: 3 },
    { date: "2025-12-11", avgScore: 71.5, runCount: 5 },
  ],
  clientGroups: [
    {
      key: "domain:acmedemo.com",
      label: "Acme Demo Law",
      domain: "acmedemo.com",
      runCount: 4,
      avgScore: 72,
      lowestScore: 58,
      latestRunAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      key: "domain:fastflowplumbing.com",
      label: "FastFlow Plumbing",
      domain: "fastflowplumbing.com",
      runCount: 3,
      avgScore: 63,
      lowestScore: 51,
      latestRunAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      key: "client:bright smile dental",
      label: "Bright Smile Dental",
      domain: "brightsmile.com",
      runCount: 2,
      avgScore: 77,
      lowestScore: 74,
      latestRunAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
  ],
  opportunities: [
    {
      runId: "run_mock_plumber",
      url: "https://www.fastflowplumbing.com/emergency-plumber-lakeland",
      title: "24/7 Emergency Plumber Lakeland | FastFlow",
      domain: "fastflowplumbing.com",
      clientLabel: "FastFlow Plumbing",
      overallScore: 48,
      reason: "Low AIO readiness (48) · 3 queries fail answer-first · 5 schema gaps",
      priority: 120,
    },
    {
      runId: MOCK_RUN_ID,
      url: MOCK_OVERVIEW.url,
      title: MOCK_OVERVIEW.title ?? null,
      domain: "demo.example.com",
      clientLabel: "Acme Demo Law",
      overallScore: 58,
      reason: "Low AIO readiness (58) · 1 query fails answer-first opening check",
      priority: 90,
    },
    {
      runId: "run_mock_hvac",
      url: "https://www.coolairhvac.com/ac-repair-tampa",
      title: "AC Repair Tampa | CoolAir HVAC",
      domain: "coolairhvac.com",
      clientLabel: null,
      overallScore: 54,
      reason: "AIO readiness (54) · competitor entity signals missing on page",
      priority: 75,
    },
    {
      runId: "run_mock_roof",
      url: "https://www.summitroofing.com/storm-damage",
      title: "Storm Damage Roofing Claims",
      domain: "summitroofing.com",
      clientLabel: "Summit Roofing",
      overallScore: 61,
      reason: "2 queries under 60 · markup gaps vs ontology",
      priority: 55,
    },
  ],
  recentRuns: [
    {
      id: MOCK_RUN_ID,
      url: MOCK_OVERVIEW.url,
      domain: "demo.example.com",
      title: MOCK_OVERVIEW.title ?? null,
      overallScore: MOCK_OVERVIEW.overallScore,
      status: "complete",
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      clientLabel: "Acme Demo Law",
      queries: MOCK_OVERVIEW.queries,
    },
    {
      id: "run_mock_plumber",
      url: "https://www.fastflowplumbing.com/emergency-plumber-lakeland",
      domain: "fastflowplumbing.com",
      title: "24/7 Emergency Plumber Lakeland | FastFlow",
      overallScore: 48,
      status: "complete",
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      clientLabel: "FastFlow Plumbing",
      queries: ["emergency plumber lakeland"],
    },
    {
      id: "run_mock_hvac",
      url: "https://www.coolairhvac.com/ac-repair-tampa",
      domain: "coolairhvac.com",
      title: "AC Repair Tampa | CoolAir HVAC",
      overallScore: 54,
      status: "complete",
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      clientLabel: null,
      queries: ["ac repair tampa"],
    },
    {
      id: "run_mock_roof",
      url: "https://www.summitroofing.com/storm-damage",
      domain: "summitroofing.com",
      title: "Storm Damage Roofing Claims",
      overallScore: 61,
      status: "complete",
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      clientLabel: "Summit Roofing",
      queries: ["storm damage roof insurance claim"],
    },
    {
      id: "run_mock_dental",
      url: "https://www.brightsmile.com/dental-implants",
      domain: "brightsmile.com",
      title: "Dental Implants | Bright Smile",
      overallScore: 77,
      status: "complete",
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      clientLabel: "Bright Smile Dental",
      queries: ["dental implants cost"],
    },
    {
      id: "run_mock_law2",
      url: "https://www.acmedemo.com/workers-comp",
      domain: "acmedemo.com",
      title: "Workers Compensation Attorney",
      overallScore: 69,
      status: "complete",
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      clientLabel: "Acme Demo Law",
      queries: ["workers comp lawyer riverside"],
    },
    {
      id: "run_mock_queued",
      url: "https://www.fastflowplumbing.com/water-heater",
      domain: "fastflowplumbing.com",
      title: "Tankless Water Heater Install",
      overallScore: null,
      status: "scoring",
      createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
      clientLabel: "FastFlow Plumbing",
      queries: ["tankless water heater install"],
    },
  ],
  scoreDistribution: [42, 51, 58, 63, 67, 72, 74, 81, 85, 88],
};
