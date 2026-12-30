import { describe, expect, it } from "vitest";
import { assignMatchedDomains, citationShareFromUrls, visibilityForQuery } from "./aggregate.js";
import type { DeepSeekSearchResultRow } from "./types.js";

function row(partial: Partial<DeepSeekSearchResultRow> & { position: number; url: string }): DeepSeekSearchResultRow {
  return {
    title: partial.title ?? "T",
    hostname: partial.hostname ?? "example.com",
    snippet: "",
    rerankScore: partial.rerankScore ?? 2,
    authority: partial.authority ?? 2,
    date: partial.date ?? null,
    siteName: null,
    matchedDomain: partial.matchedDomain ?? null,
    ...partial,
  };
}

describe("deepseek aggregate", () => {
  it("matches domains to results", () => {
    const raw = [
      { position: 1, title: "A", url: "https://client.com/a", hostname: "client.com", snippet: "", rerankScore: 2.1, authority: 3, date: null, siteName: null },
      { position: 2, title: "B", url: "https://rival.com/b", hostname: "rival.com", snippet: "", rerankScore: 1.8, authority: 2, date: "2026-01-01T00:00:00Z", siteName: null },
    ];
    const withMatch = assignMatchedDomains(raw, ["client.com", "rival.com"]);
    expect(withMatch[0]!.matchedDomain).toBe("client.com");
    expect(withMatch[1]!.matchedDomain).toBe("rival.com");
  });

  it("computes per-query top rates", () => {
    const results: DeepSeekSearchResultRow[] = [
      row({ position: 1, url: "https://client.com/a", hostname: "client.com", matchedDomain: "client.com" }),
      row({ position: 5, url: "https://rival.com/b", hostname: "rival.com", matchedDomain: "rival.com" }),
    ];
    const snap = visibilityForQuery("q", results, ["client.com", "rival.com"]);
    expect(snap.byDomain["client.com"]!.top1).toBe(1);
    expect(snap.byDomain["rival.com"]!.top10).toBe(1);
    expect(snap.byDomain["rival.com"]!.top1).toBe(0);
  });

  it("citation share splits by domain", () => {
    const share = citationShareFromUrls(
      ["https://client.com/a", "https://client.com/b", "https://rival.com/x"],
      ["client.com", "rival.com"],
    );
    expect(share["client.com"]).toBeCloseTo(2 / 3);
    expect(share["rival.com"]).toBeCloseTo(1 / 3);
  });
});