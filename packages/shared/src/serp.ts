export interface SerpOrganicResult {
  rank: number;
  title: string;
  url: string;
  snippet: string;
  domain?: string;
}

export interface AiOverviewCitation {
  title: string;
  url: string;
  domain: string;
  snippet?: string;
  position: number;
  isYourSite?: boolean;
}

/** Structured data extracted from live SERP DOM (AI Overview block). */
export interface AiOverviewDom {
  present: boolean;
  headline?: string;
  paragraphs: string[];
  listItems: string[];
  citations: AiOverviewCitation[];
  inlineLinks: { text: string; url: string; domain: string }[];
  relatedQuestions: string[];
  /** Which root selector matched (for debugging when Google changes layout). */
  containerHint?: string;
  rawText?: string;
  yourSiteCited: boolean;
  yourSiteCitationIndex?: number | null;
}

export interface SerpSearchResult {
  query: string;
  engine: "google";
  fetchedAt: string;
  region: string;
  language: string;
  aiOverview: AiOverviewDom;
  organic: SerpOrganicResult[];
  yourUrlRank?: number | null;
  extractionVersion: string;
  warnings?: string[];
  error?: string;
  remediation?: string;
}

export const SERP_EXTRACTION_VERSION = "aio-dom-v1";

export const MOCK_SERP: SerpSearchResult = {
  query: "riverside personal injury lawyer",
  engine: "google",
  fetchedAt: new Date().toISOString(),
  region: "US",
  language: "en",
  extractionVersion: SERP_EXTRACTION_VERSION,
  aiOverview: {
    present: true,
    headline: "AI Overview",
    paragraphs: [
      "Riverside car accident attorneys typically work on contingency, meaning clients pay no upfront legal fees.",
      "Colorado requires reporting accidents with injury or property damage over $1,000.",
    ],
    listItems: [
      "Seek medical care and document the scene after a crash.",
      "Statute of limitations for most injury claims is three years in Colorado.",
    ],
    citations: [
      {
        position: 1,
        title: "Riverside Personal Injury Attorney | Acme Demo Law",
        url: "https://www.demo.example.com/practice/personal-injury-attorney-riverside",
        domain: "demo.example.com",
        snippet: "Trial attorneys representing injured drivers in Riverside…",
        isYourSite: true,
      },
      {
        position: 2,
        title: "Colorado.gov — Personal Injury",
        url: "https://www.colorado.gov/",
        domain: "colorado.gov",
        snippet: "State resources for injury victims…",
      },
    ],
    inlineLinks: [
      {
        text: "contingency fees",
        url: "https://www.demo.example.com/personal-injury/fees",
        domain: "demo.example.com",
      },
    ],
    relatedQuestions: [
      "How much does a car accident lawyer cost in Colorado?",
      "What is the statute of limitations for car accidents in Riverside?",
    ],
    containerHint: "mock",
    rawText:
      "Riverside car accident attorneys typically work on contingency…",
    yourSiteCited: true,
    yourSiteCitationIndex: 1,
  },
  organic: [
    {
      rank: 1,
      title: "Riverside Personal Injury Attorney | Acme Demo Law",
      url: "https://www.demo.example.com/practice/personal-injury-attorney-riverside",
      snippet: "Injured in a Riverside car crash? Free consultation with trial attorneys…",
      domain: "demo.example.com",
    },
    {
      rank: 2,
      title: "Best Car Accident Lawyers in Riverside, CA",
      url: "https://example-directory.com/denver-car-accident",
      snippet: "Compare top-rated personal injury attorneys…",
      domain: "example-directory.com",
    },
    {
      rank: 3,
      title: "Colorado DMV — After an Accident",
      url: "https://dmv.colorado.gov/",
      snippet: "Reporting requirements after a collision in Colorado…",
      domain: "dmv.colorado.gov",
    },
  ],
  yourUrlRank: 1,
};
