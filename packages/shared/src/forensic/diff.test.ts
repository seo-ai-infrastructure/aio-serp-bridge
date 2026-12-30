import { describe, expect, it } from "vitest";
import { diffForensicDossiers } from "./diff.js";
import { MOCK_FORENSIC_DOSSIER } from "./mock-dossier.js";

describe("diffForensicDossiers", () => {
  it("detects pool URL changes between runs", () => {
    const after = structuredClone(MOCK_FORENSIC_DOSSIER);
    after.clusters[0]!.candidatePool.push({
      candidateIndex: "99",
      extracted: {
        title: "New source",
        snippet: null,
        url: "https://example.com/new-page",
        domain: "example.com",
        mid: null,
        coords: null,
        syntheticQuery: null,
      },
    });

    const diff = diffForensicDossiers(MOCK_FORENSIC_DOSSIER, after);
    expect(diff.poolUrlsAdded).toContain("https://example.com/new-page");
  });
});
