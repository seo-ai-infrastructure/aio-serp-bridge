import { describe, expect, it } from "vitest";
import {
  ensurePhoneInSummary,
  formatUsPhone,
  polishBlufSummary,
  summaryContainsPhone,
} from "./bluf-text.js";

describe("formatUsPhone", () => {
  it("formats 10-digit numbers", () => {
    expect(formatUsPhone("8636464370")).toBe("(863) 646-4370");
    expect(formatUsPhone("18636464370")).toBe("(863) 646-4370");
  });
});

describe("polishBlufSummary", () => {
  it("replaces our business and raw phone", () => {
    const { text } = polishBlufSummary(
      "Our business, Benny Franklin Plumbing, offers 24/7 service. Call 8636464370.",
      "Ben Franklin Plumbing",
      "8636464370",
    );
    expect(text.toLowerCase()).toContain("ben franklin plumbing");
    expect(text).toContain("(863) 646-4370");
    expect(text.toLowerCase()).not.toContain("our business");
  });
});

describe("summaryContainsPhone", () => {
  it("detects formatted phones", () => {
    expect(summaryContainsPhone("Call (863) 646-4370 today", "8636464370")).toBe(true);
    expect(summaryContainsPhone("Call 8636464370 today", "8636464370")).toBe(true);
  });
});

describe("ensurePhoneInSummary", () => {
  it("appends formatted phone within word cap", () => {
    const { text } = ensurePhoneInSummary("Short summary.", "8636464370", 100);
    expect(text).toContain("(863) 646-4370");
  });
});