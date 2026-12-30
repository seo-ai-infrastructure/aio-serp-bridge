import { describe, expect, it } from "vitest";
import { isV1Pending, mapJobToV1Status } from "./v1-status.js";
import type { ContentOptJob } from "./types.js";

const base = {
  id: "copt_test",
  stage: "",
  url: null,
  sourceRunId: null,
  config: {
    numQueries: 5,
    suggestionsNum: 3,
    concurrency: 3,
  },
  model: "test",
  error: null,
  createdAt: "",
  completedAt: null,
  artifacts: {},
} satisfies Omit<ContentOptJob, "status">;

describe("mapJobToV1Status", () => {
  it("prefers explicit v1Status", () => {
    expect(
      mapJobToV1Status({ ...base, status: "queued", v1Status: "PROCESSING" }),
    ).toBe("PROCESSING");
  });

  it("maps internal steps", () => {
    expect(mapJobToV1Status({ ...base, status: "complete" })).toBe("SUCCESS");
    expect(mapJobToV1Status({ ...base, status: "failed" })).toBe("FAILED");
    expect(mapJobToV1Status({ ...base, status: "revision" })).toBe("PROCESSING");
  });
});

describe("isV1Pending", () => {
  it("returns true for queued and processing", () => {
    expect(isV1Pending("QUEUED")).toBe(true);
    expect(isV1Pending("PROCESSING")).toBe(true);
    expect(isV1Pending("SUCCESS")).toBe(false);
  });
});
