export interface ForensicMeta {
  query: string | null;
  timestamp: string;
  url: string;
  totalClaimClusters: number;
  targetDomain?: string | null;
  diagnostics?: string[];
}

export interface VisibleCitation {
  label: string;
  url: string | null;
  ping: string | null;
  ved: string | null;
  hveid: string | null;
}

export interface ExtractedNode {
  title: string | null;
  snippet: string | null;
  url: string | null;
  domain: string | null;
  mid: string | null;
  coords: { lng: number; lat: number } | null;
  syntheticQuery: string | null;
}

export interface ObservedNumericTriplet {
  raw: unknown;
  timestampMicroseconds?: number;
  parsedUtc: string | null;
  param2?: unknown;
  param3?: unknown;
}

export interface AttestationToken {
  rawBase64: string | null;
  decoded: Record<string, unknown> | null;
}

export interface ForensicCandidate {
  containerPrefix?: string;
  candidateIndex?: string;
  componentJsuid?: string | null;
  extracted?: ExtractedNode;
  observedNumericTriplet?: ObservedNumericTriplet | null;
  attestationToken?: AttestationToken;
  parseError?: string;
}

export interface ForensicAudit {
  candidatePoolSize: number;
  attributionMismatchFlag: boolean;
  apparentSupportingCandidate:
    | { title?: string | null; url?: string | null; index?: string }
    | "Matches Visible or Unresolved";
}

export interface ForensicCluster {
  clusterIndex: number;
  uuid: string;
  claimText: string;
  visibleCitation: VisibleCitation;
  audit: ForensicAudit;
  candidatePool: ForensicCandidate[];
}

export interface ForensicDossier {
  meta: ForensicMeta;
  clusters: ForensicCluster[];
}

export type ForensicDossierExport = ForensicDossier & {
  id?: string;
};
