import { describe, expect, it, vi } from "vitest";
import { lookup } from "node:dns/promises";
import { assertPublicHttpUrl, SsrfBlockedError } from "./ssrf.js";

vi.mock("node:dns/promises", () => ({
  lookup: vi.fn(),
}));

describe("assertPublicHttpUrl", () => {
  it("allows a public https URL when DNS is public", async () => {
    vi.mocked(lookup).mockResolvedValue([
      { address: "93.184.216.34", family: 4 },
    ] as Awaited<ReturnType<typeof lookup>>);
    const url = await assertPublicHttpUrl("https://example.com/page");
    expect(url.hostname).toBe("example.com");
  });

  it("blocks loopback literal IPs", async () => {
    await expect(assertPublicHttpUrl("http://127.0.0.1/")).rejects.toBeInstanceOf(
      SsrfBlockedError,
    );
  });

  it("blocks private literal IPs", async () => {
    await expect(assertPublicHttpUrl("http://10.1.2.3/")).rejects.toBeInstanceOf(
      SsrfBlockedError,
    );
  });

  it("blocks hostnames that resolve to private IPs", async () => {
    vi.mocked(lookup).mockResolvedValue([
      { address: "192.168.1.1", family: 4 },
    ] as Awaited<ReturnType<typeof lookup>>);
    await expect(assertPublicHttpUrl("http://evil.example/")).rejects.toBeInstanceOf(
      SsrfBlockedError,
    );
  });

  it("blocks non-http schemes", async () => {
    await expect(assertPublicHttpUrl("file:///etc/passwd")).rejects.toBeInstanceOf(
      SsrfBlockedError,
    );
  });
});