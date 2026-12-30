import type { ForensicDossier } from "./types.js";

export function normalizeDomain(input: string): string {
  try {
    const host = input.includes("://")
      ? new URL(input).hostname
      : input.replace(/^www\./, "");
    return host.replace(/^www\./, "").toLowerCase();
  } catch {
    return input.replace(/^www\./, "").toLowerCase();
  }
}

export function forensicTargetSummary(
  dossier: ForensicDossier,
  targetDomain: string,
): {
  domain: string;
  citedInVisible: boolean;
  inCandidatePool: boolean;
  visibleCitationClusters: number[];
  poolClusters: { clusterIndex: number; candidateIndex?: string }[];
} {
  const domain = normalizeDomain(targetDomain);
  const visibleCitationClusters: number[] = [];
  const poolClusters: { clusterIndex: number; candidateIndex?: string }[] = [];

  for (const c of dossier.clusters) {
    const visUrl = c.visibleCitation.url;
    if (visUrl) {
      try {
        if (normalizeDomain(new URL(visUrl).hostname) === domain) {
          visibleCitationClusters.push(c.clusterIndex);
        }
      } catch {
        /* ignore */
      }
    }
    for (const cand of c.candidatePool) {
      const u = cand.extracted?.url;
      const d = cand.extracted?.domain;
      if (
        (u && normalizeDomain(new URL(u).hostname) === domain) ||
        (d && normalizeDomain(d) === domain)
      ) {
        poolClusters.push({
          clusterIndex: c.clusterIndex,
          candidateIndex: cand.candidateIndex,
        });
      }
    }
  }

  return {
    domain,
    citedInVisible: visibleCitationClusters.length > 0,
    inCandidatePool: poolClusters.length > 0,
    visibleCitationClusters,
    poolClusters,
  };
}
