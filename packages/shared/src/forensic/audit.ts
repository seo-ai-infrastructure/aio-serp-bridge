import { decodeProtobufWire } from "./protobuf.js";
import { extractNodeData } from "./extract-node.js";
import type { ForensicDossier } from "./types.js";

export interface AuditContext {
  document: Document;
  pageUrl: string;
  targetDomain?: string | null;
}

function decodeEntities(doc: Document, str: string): string {
  if (!str) return "";
  const el = doc.createElement("textarea");
  el.innerHTML = str;
  return el.value;
}

/** Verbatim logic from aio-auditor.user.js — runs against a live Document. */
export function runForensicAudit(ctx: AuditContext): ForensicDossier {
  const { document, pageUrl, targetDomain } = ctx;
  const diagnostics: string[] = [];

  const candidateComponents = new Map<
    string,
    {
      el: Element;
      prefix: string;
      suffix: string;
      suuid: string;
    }[]
  >();

  document.querySelectorAll("[data-suuid]").forEach((el) => {
    const suuid = el.getAttribute("data-suuid");
    if (!suuid) return;
    const [prefix, key] = suuid.split("|");
    if (!key) return;

    const lastHyphen = key.lastIndexOf("-");
    if (lastHyphen === -1) return;

    const parentUuid = key.slice(0, lastHyphen);
    const suffix = key.slice(lastHyphen + 1);

    if (!candidateComponents.has(parentUuid)) {
      candidateComponents.set(parentUuid, []);
    }
    candidateComponents.get(parentUuid)!.push({ el, prefix, suffix, suuid });
  });

  const triggerButtons = document.querySelectorAll("button[data-icl-uuid]");
  if (!triggerButtons.length) {
    diagnostics.push("no_markers_found");
  }

  const aioClusters: ForensicDossier["clusters"] = [];

  triggerButtons.forEach((button, idx) => {
    const uuid = button.getAttribute("data-icl-uuid");
    if (!uuid) return;

    const passage = button.closest("li, div.n6owBd, article");
    const claimText = passage
      ? (passage.textContent || (passage as HTMLElement).innerText || "")
          .replace(/\s+/g, " ")
          .trim()
      : "";
    const visibleLabel =
      button.getAttribute("aria-label") || button.textContent?.trim() || "";

    const visibleAnchor = button.parentElement?.querySelector(
      "a.PMDqCb, a.H23r4e, a[href]",
    );
    const visibleUrl = visibleAnchor?.getAttribute("href") || null;
    const ping = visibleAnchor?.getAttribute("ping") || null;
    const ved = button.getAttribute("data-ved");
    const hveid = button.getAttribute("data-hveid");

    const candidatePool: ForensicDossier["clusters"][0]["candidatePool"] = [];
    const matchedComponents = candidateComponents.get(uuid) || [];

    for (const comp of matchedComponents) {
      const iterator = document.createNodeIterator(
        comp.el,
        typeof NodeFilter !== "undefined" ? NodeFilter.SHOW_COMMENT : 128,
      );
      let cNode: Node | null;
      while ((cNode = iterator.nextNode())) {
        const val = cNode.nodeValue || "";
        if (!val.startsWith("TgQPHd|||")) continue;

        try {
          const decoded = decodeEntities(document, val.slice("TgQPHd|||".length));
          const parsed = JSON.parse(decoded) as unknown;
          const extracted = extractNodeData(parsed);

          const observedNumericTriplet =
            (parsed as { 0?: { 1?: { 13?: unknown } } })?.[0]?.[1]?.[13] ??
            null;
          const attestationHash =
            (parsed as { 0?: { 1?: { 22?: string } } })?.[0]?.[1]?.[22] ??
            null;
          const decodedAttestation = attestationHash
            ? decodeProtobufWire(attestationHash)
            : null;

          candidatePool.push({
            containerPrefix: comp.prefix,
            candidateIndex: comp.suffix,
            componentJsuid: comp.el.getAttribute("jsuid"),
            extracted,
            observedNumericTriplet: observedNumericTriplet
              ? {
                  raw: observedNumericTriplet,
                  timestampMicroseconds: Array.isArray(observedNumericTriplet)
                    ? (observedNumericTriplet[0] as number)
                    : undefined,
                  parsedUtc:
                    Array.isArray(observedNumericTriplet) &&
                    typeof observedNumericTriplet[0] === "number"
                      ? new Date(
                          observedNumericTriplet[0] / 1000,
                        ).toISOString()
                      : null,
                  param2: Array.isArray(observedNumericTriplet)
                    ? observedNumericTriplet[1]
                    : undefined,
                  param3: Array.isArray(observedNumericTriplet)
                    ? observedNumericTriplet[2]
                    : undefined,
                }
              : null,
            attestationToken: {
              rawBase64: attestationHash,
              decoded: decodedAttestation,
            },
          });
        } catch (err) {
          candidatePool.push({
            containerPrefix: comp.prefix,
            parseError:
              err instanceof Error ? err.message : String(err),
          });
        }
      }
    }

    let attributionMismatch = false;
    let actualEntityMatch: (typeof candidatePool)[0] | null = null;

    if (visibleUrl && candidatePool.length > 0) {
      try {
        const visibleHost = new URL(visibleUrl).hostname.replace("www.", "");
        const matchesVisible = candidatePool.some(
          (c) => c.extracted?.url && c.extracted.url.includes(visibleHost),
        );
        if (!matchesVisible && !visibleLabel.includes("Google")) {
          attributionMismatch = true;
        }

        const words = claimText
          .toLowerCase()
          .split(/[^a-z0-9]/)
          .filter((w) => w.length > 4);
        actualEntityMatch =
          candidatePool.find((c) => {
            const title = (c.extracted?.title || "").toLowerCase();
            const snip = (c.extracted?.snippet || "").toLowerCase();
            return words.some((w) => title.includes(w) || snip.includes(w));
          }) || null;
      } catch {
        /* ignore */
      }
    }

    aioClusters.push({
      clusterIndex: idx + 1,
      uuid,
      claimText,
      visibleCitation: {
        label: visibleLabel,
        url: visibleUrl,
        ping,
        ved,
        hveid,
      },
      audit: {
        candidatePoolSize: candidatePool.length,
        attributionMismatchFlag: attributionMismatch,
        apparentSupportingCandidate: actualEntityMatch
          ? {
              title: actualEntityMatch.extracted?.title,
              url: actualEntityMatch.extracted?.url,
              index: actualEntityMatch.candidateIndex,
            }
          : "Matches Visible or Unresolved",
      },
      candidatePool,
    });
  });

  let query: string | null = null;
  try {
    query = new URL(pageUrl).searchParams.get("q");
  } catch {
    query = null;
  }

  return {
    meta: {
      query,
      timestamp: new Date().toISOString(),
      url: pageUrl,
      totalClaimClusters: aioClusters.length,
      targetDomain: targetDomain ?? null,
      diagnostics: diagnostics.length ? diagnostics : undefined,
    },
    clusters: aioClusters,
  };
}
