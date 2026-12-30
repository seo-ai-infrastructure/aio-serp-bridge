import { describe, expect, it } from "vitest";
import { decodeHtmlEntities } from "./html-entities.js";

describe("decodeHtmlEntities", () => {
  it("decodes named and numeric entities", () => {
    expect(decodeHtmlEntities("Tom &amp; Jerry &quot;Friends&quot;")).toBe(
      'Tom & Jerry "Friends"',
    );
    expect(decodeHtmlEntities("&#8217;s")).toBe("’s");
  });
});
