import { describe, expect, it } from "vitest";
import {
  countVisibleWords,
  htmlToMarkdown,
  looksLikeBotWall,
  looksLikeBrowserErrorPage,
  looksLikeSpaShell,
} from "./index.js";

const CAPITAL_BAIL_CHROMIUM_ERROR = `<!DOCTYPE html>
<html><head><title>capital-bail-bonds.com</title></head>
<body id="t"><div id="main-frame-error" class="interstitial-wrapper">
<h1><span>This site can&#39;t be reached</span></h1>
<p>The connection was reset.</p>
<div class="error-code">ERR_CONNECTION_RESET</div>
</hr></div></body></html>`;

describe("ingest heuristics", () => {
  it("counts visible words without script content", () => {
    const html = `<html><script>var x=1</script><body><p>one two three</p></body></html>`;
    expect(countVisibleWords(html)).toBe(3);
  });

  it("detects SPA shell with few words", () => {
    const html = `<!DOCTYPE html><html><body><div id="root"></div><script src="/app.js"></script></body></html>`;
    expect(looksLikeSpaShell(html)).toBe(true);
  });

  it("does not flag pages with enough text", () => {
    const words = Array.from({ length: 120 }, (_, i) => `word${i}`).join(" ");
    expect(looksLikeSpaShell(`<body><p>${words}</p></body>`)).toBe(false);
  });

  it("detects bot wall copy", () => {
    expect(
      looksLikeBotWall("<html>Checking your browser before accessing</html>"),
    ).toBe(true);
  });

  it("detects 403 forbidden pages", () => {
    expect(looksLikeBotWall("<title>403 - Forbidden</title><body></body>")).toBe(
      true,
    );
  });

  it("detects Chromium ERR_CONNECTION_RESET interstitials (capital-bail-bonds.com)", () => {
    expect(
      looksLikeBrowserErrorPage(
        CAPITAL_BAIL_CHROMIUM_ERROR,
        undefined,
        "https://capital-bail-bonds.com/bridgeport-ct/",
      ),
    ).toBe(true);
  });
});

describe("htmlToMarkdown", () => {
  it("converts headings and lists", () => {
    const md = htmlToMarkdown(
      `<main><h1>Title</h1><ul><li>First</li><li>Second</li></ul></main>`,
    );
    expect(md).toContain("# Title");
    expect(md).toContain("- First");
    expect(md).toContain("- Second");
  });
});
