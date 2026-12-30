import type { ForensicDossier } from "./types.js";
import { normalizeDomain } from "./summary.js";

export interface ForensicDiff {
  query: string | null;
  citationsAdded: { clusterIndex: number; url: string }[];
  citationsRemoved: { clusterIndex: number; url: string }[];
  poolUrlsAdded: string[];
  poolUrlsRemoved: string[];
}

function visibleUrls(d: ForensicDossier): Set<string> {
  const s = new Set<string>();
  for (const c of d.clusters) {
    if (c.visibleCitation.url) s.add(c.visibleCitation.url);
  }
  return s;
}

function poolUrls(d: ForensicDossier): Set<string> {
  const s = new Set<string>();
  for (const c of d.clusters) {
    for (const p of c.candidatePool) {
      if (p.extracted?.url) s.add(p.extracted.url);
    }
  }
  return s;
}

export function diffForensicDossiers(
  before: ForensicDossier,
  after: ForensicDossier,
): ForensicDiff {
  const bVis = visibleUrls(before);
  const aVis = visibleUrls(after);
  const bPool = poolUrls(before);
  const aPool = poolUrls(after);

  const citationsAdded: ForensicDiff["citationsAdded"] = [];
  const citationsRemoved: ForensicDiff["citationsRemoved"] = [];

  for (const c of after.clusters) {
    const u = c.visibleCitation.url;
    if (u && !bVis.has(u)) citationsAdded.push({ clusterIndex: c.clusterIndex, url: u });
  }
  for (const c of before.clusters) {
    const u = c.visibleCitation.url;
    if (u && !aVis.has(u)) citationsRemoved.push({ clusterIndex: c.clusterIndex, url: u });
  }

  const poolUrlsAdded = [...aPool].filter((u) => !bPool.has(u));
  const poolUrlsRemoved = [...bPool].filter((u) => !aPool.has(u));

  return {
    query: after.meta.query ?? before.meta.query,
    citationsAdded,
    citationsRemoved,
    poolUrlsAdded,
    poolUrlsRemoved,
  };
}

export { normalizeDomain };
