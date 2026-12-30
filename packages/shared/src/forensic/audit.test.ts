import { describe, expect, it } from "vitest";
import { parseHTML } from "linkedom";
import { runForensicAudit } from "./audit.js";
import { decodeProtobufWire } from "./protobuf.js";
import { buildMinimalAioFixture } from "./fixtures/build-fixture.js";

describe("decodeProtobufWire", () => {
  it("decodes a simple base64 payload", () => {
    const decoded = decodeProtobufWire(btoa("Hello"));
    expect(decoded).not.toBeNull();
  });
});

describe("runForensicAudit", () => {
  it("finds clusters from fixture HTML", () => {
    const html = buildMinimalAioFixture();
    const { document } = parseHTML(html);
    const dossier = runForensicAudit({
      document: document as unknown as Document,
      pageUrl: "https://www.google.com/search?q=denver+lawyer",
      targetDomain: "demo.example.com",
    });
    expect(dossier.clusters.length).toBe(1);
    expect(dossier.clusters[0]!.candidatePool.length).toBeGreaterThan(0);
    expect(dossier.clusters[0]!.candidatePool[0]!.extracted?.title).toContain(
      "Acme Demo",
    );
  });

  it("reports no markers diagnostic", () => {
    const { document } = parseHTML("<html><body></body></html>");
    const dossier = runForensicAudit({
      document: document as unknown as Document,
      pageUrl: "https://www.google.com/search?q=test",
    });
    expect(dossier.meta.diagnostics).toContain("no_markers_found");
  });
});
