import type { ContentOptJob, ContentOptStep, ContentOptV1Status } from "./types.js";

export function mapJobToV1Status(
  job: Pick<ContentOptJob, "status"> & { v1Status?: ContentOptV1Status | null },
): ContentOptV1Status {
  if (job.v1Status) return job.v1Status;
  switch (job.status as ContentOptStep) {
    case "complete":
      return "SUCCESS";
    case "failed":
      return "FAILED";
    case "queued":
      return "QUEUED";
    default:
      return "PROCESSING";
  }
}

export function isV1Pending(status: ContentOptV1Status): boolean {
  return status === "QUEUED" || status === "PROCESSING";
}
