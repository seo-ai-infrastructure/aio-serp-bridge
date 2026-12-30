import type { ForensicDossier } from "./types.js";

export function exportDossierJson(d: ForensicDossier): string {
  return JSON.stringify(d, null, 2);
}

export function exportDossierCsv(d: ForensicDossier): string {
  const rows = [
    [
      "clusterIndex",
      "claimText",
      "visibleLabel",
      "visibleUrl",
      "candidatePoolSize",
      "attributionMismatch",
      "candidateIndex",
      "title",
      "url",
      "domain",
      "mid",
      "syntheticQuery",
    ].join(","),
  ];

  for (const c of d.clusters) {
    if (!c.candidatePool.length) {
      rows.push(
        [
          c.clusterIndex,
          csvEscape(c.claimText),
          csvEscape(c.visibleCitation.label),
          csvEscape(c.visibleCitation.url ?? ""),
          c.audit.candidatePoolSize,
          c.audit.attributionMismatchFlag,
          "",
          "",
          "",
          "",
          "",
          "",
        ].join(","),
      );
      continue;
    }
    for (const cand of c.candidatePool) {
      rows.push(
        [
          c.clusterIndex,
          csvEscape(c.claimText),
          csvEscape(c.visibleCitation.label),
          csvEscape(c.visibleCitation.url ?? ""),
          c.audit.candidatePoolSize,
          c.audit.attributionMismatchFlag,
          cand.candidateIndex ?? "",
          csvEscape(cand.extracted?.title ?? ""),
          csvEscape(cand.extracted?.url ?? ""),
          csvEscape(cand.extracted?.domain ?? ""),
          csvEscape(cand.extracted?.mid ?? ""),
          csvEscape(cand.extracted?.syntheticQuery ?? ""),
        ].join(","),
      );
    }
  }
  return rows.join("\n");
}

function csvEscape(s: string): string {
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportDossierMarkdown(d: ForensicDossier): string {
  const lines = [
    `# AIO Forensic Dossier`,
    ``,
    `- Query: ${d.meta.query ?? "—"}`,
    `- Captured: ${d.meta.timestamp}`,
    `- URL: ${d.meta.url}`,
    `- Clusters: ${d.meta.totalClaimClusters}`,
    ``,
  ];
  if (d.meta.diagnostics?.length) {
    lines.push(`> Diagnostics: ${d.meta.diagnostics.join(", ")}`, ``);
  }
  for (const c of d.clusters) {
    lines.push(
      `## Cluster ${c.clusterIndex}`,
      ``,
      c.claimText,
      ``,
      `**Visible citation:** ${c.visibleCitation.label}${c.visibleCitation.url ? ` — ${c.visibleCitation.url}` : ""}`,
      `**Pool size:** ${c.audit.candidatePoolSize} · **Attribution mismatch (heuristic):** ${c.audit.attributionMismatchFlag}`,
      ``,
    );
    for (const cand of c.candidatePool) {
      lines.push(
        `- [${cand.candidateIndex}] ${cand.extracted?.title ?? "—"} · ${cand.extracted?.domain ?? ""} · ${cand.extracted?.url ?? ""}`,
      );
    }
    lines.push("");
  }
  return lines.join("\n");
}
