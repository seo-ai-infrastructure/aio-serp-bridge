import { urlMatchesDomain } from "./domain.js";
import type { DeepSeekSearchResultRow, DomainVisibilityMetrics, QueryVisibilitySnapshot } from "./types.js";

function emptyMetrics(domain: string): DomainVisibilityMetrics {
  return {
    domain,
    appearances: 0,
    bestPosition: null,
    top1: 0,
    top3: 0,
    top10: 0,
    avgRerank: null,
    avgAuthority: null,
    shareOfVoice: 0,
  };
}

function daysSince(iso: string, now = Date.now()): number | null {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  return (now - t) / (1000 * 60 * 60 * 24);
}

export function assignMatchedDomains(
  results: Omit<DeepSeekSearchResultRow, "matchedDomain">[],
  trackedDomains: string[],
): DeepSeekSearchResultRow[] {
  return results.map((r) => {
    let matched: string | null = null;
    for (const d of trackedDomains) {
      if (urlMatchesDomain(r.url, d)) {
        matched = d;
        break;
      }
    }
    return { ...r, matchedDomain: matched };
  });
}

export function visibilityForQuery(
  query: string,
  results: DeepSeekSearchResultRow[],
  trackedDomains: string[],
): QueryVisibilitySnapshot {
  const byDomain: Record<string, DomainVisibilityMetrics> = {};
  for (const d of trackedDomains) byDomain[d] = emptyMetrics(d);

  const topN = results.slice(0, 10);
  const voiceCounts = new Map<string, number>();
  for (const r of topN) {
    const key = r.hostname;
    voiceCounts.set(key, (voiceCounts.get(key) ?? 0) + 1);
  }
  const voiceTotal = [...voiceCounts.values()].reduce((a, b) => a + b, 0) || 1;

  for (const d of trackedDomains) {
    const hits = results.filter((r) => r.matchedDomain === d);
    const m = byDomain[d]!;
    m.appearances = hits.length;
    if (hits.length) {
      m.bestPosition = Math.min(...hits.map((h) => h.position));
      m.top1 = m.bestPosition === 1 ? 1 : 0;
      m.top3 = m.bestPosition != null && m.bestPosition <= 3 ? 1 : 0;
      m.top10 = m.bestPosition != null && m.bestPosition <= 10 ? 1 : 0;
      m.avgRerank = hits.reduce((s, h) => s + h.rerankScore, 0) / hits.length;
      const auth = hits.map((h) => h.authority).filter((a) => a >= 0);
      m.avgAuthority = auth.length ? auth.reduce((s, a) => s + a, 0) / auth.length : null;
    }
    const clientHostHits = topN.filter((r) => urlMatchesDomain(r.url, d));
    m.shareOfVoice = clientHostHits.length / voiceTotal;
  }

  const client = trackedDomains[0];
  const clientHits = client ? results.filter((r) => r.matchedDomain === client) : [];
  const buckets = { d30: 0, d90: 0, d365: 0, older: 0, unknown: 0 };
  let clientNullDates = 0;
  const now = Date.now();
  for (const h of clientHits) {
    if (!h.date) {
      buckets.unknown += 1;
      clientNullDates += 1;
      continue;
    }
    const age = daysSince(h.date, now);
    if (age == null) {
      buckets.unknown += 1;
      clientNullDates += 1;
      continue;
    }
    if (age <= 30) buckets.d30 += 1;
    else if (age <= 90) buckets.d90 += 1;
    else if (age <= 365) buckets.d365 += 1;
    else buckets.older += 1;
  }

  return {
    query,
    byDomain,
    clientNullDates,
    freshnessBuckets: buckets,
    droppedUrlsAfterFilter: [],
  };
}

export function mergeDomainMetrics(
  snapshots: QueryVisibilitySnapshot[],
  trackedDomains: string[],
): Record<string, DomainVisibilityMetrics> {
  const out: Record<string, DomainVisibilityMetrics> = {};
  for (const d of trackedDomains) {
    out[d] = emptyMetrics(d);
  }
  const n = snapshots.length || 1;
  for (const snap of snapshots) {
    for (const d of trackedDomains) {
      const src = snap.byDomain[d];
      const dst = out[d]!;
      if (!src) continue;
      dst.top1 += src.top1;
      dst.top3 += src.top3;
      dst.top10 += src.top10;
      dst.appearances += src.appearances;
      dst.shareOfVoice += src.shareOfVoice;
      if (src.bestPosition != null) {
        dst.bestPosition =
          dst.bestPosition == null ? src.bestPosition : Math.min(dst.bestPosition, src.bestPosition);
      }
    }
  }
  for (const d of trackedDomains) {
    const m = out[d]!;
    m.top1 = m.top1 / n;
    m.top3 = m.top3 / n;
    m.top10 = m.top10 / n;
    m.shareOfVoice = m.shareOfVoice / n;
  }
  return out;
}

export function citationShareFromUrls(
  citationUrls: string[],
  trackedDomains: string[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const d of trackedDomains) counts[d] = 0;
  if (!citationUrls.length) return counts;
  for (const url of citationUrls) {
    for (const d of trackedDomains) {
      if (urlMatchesDomain(url, d)) {
        counts[d] = (counts[d] ?? 0) + 1;
        break;
      }
    }
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  for (const d of trackedDomains) {
    counts[d] = (counts[d] ?? 0) / total;
  }
  return counts;
}