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

export interface AiOverviewDom {
  present: boolean;
  headline?: string;
  paragraphs: string[];
  listItems: string[];
  citations: AiOverviewCitation[];
  inlineLinks: { text: string; url: string; domain: string }[];
  relatedQuestions: string[];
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

