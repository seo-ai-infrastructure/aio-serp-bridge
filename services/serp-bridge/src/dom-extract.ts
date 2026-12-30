/**
 * Serialized into CloakBrowser via page.evaluate — no imports.
 */
export function extractSerpDom(compareUrl: string | undefined) {
  const warnings: string[] = [];

  function normUrl(href: string): string | null {
    try {
      if (href.startsWith("/url?")) {
        const u = new URL(href, location.origin);
        href = u.searchParams.get("q") ?? href;
      }
      const abs = new URL(href, location.origin);
      if (!["http:", "https:"].includes(abs.protocol)) return null;
      if (abs.hostname.includes("google.")) return null;
      abs.hash = "";
      return abs.toString();
    } catch {
      return null;
    }
  }

  function domainOf(url: string): string {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  }

  function samePage(a: string, b: string): boolean {
    try {
      const ua = new URL(a);
      const ub = new URL(b);
      return (
        ua.hostname.replace(/^www\./, "") === ub.hostname.replace(/^www\./, "") &&
        ua.pathname.replace(/\/$/, "") === ub.pathname.replace(/\/$/, "")
      );
    } catch {
      return false;
    }
  }

  function textOf(el: Element | null): string {
    return (el?.textContent ?? "").replace(/\s+/g, " ").trim();
  }

  function findAiRoot(): { root: Element; hint: string } | null {
    const headings = [...document.querySelectorAll("h2, h3, div[role='heading']")];
    for (const h of headings) {
      const t = textOf(h);
      if (/^AI Overview$/i.test(t) || /Generative AI/i.test(t)) {
        const root =
          h.closest("[data-container-id]") ??
          h.closest(".MjjYud") ??
          h.parentElement?.parentElement;
        if (root) return { root, hint: "heading-ai-overview" };
      }
    }

    const candidates = [
      "[data-container-id='aimfl']",
      "[data-container-id]",
      "div[data-snhf='0']",
      ".WaaZC",
      ".LRE54",
    ];
    for (const sel of candidates) {
      const el = document.querySelector(sel);
      if (el && textOf(el).length > 120) {
        return { root: el, hint: sel };
      }
    }

    const generative = [...document.querySelectorAll("div")].find((d) => {
      const t = textOf(d);
      return t.length > 200 && /AI Overview|cited sources/i.test(t);
    });
    if (generative) return { root: generative, hint: "generative-heuristic" };

    return null;
  }

  const aiRoot = findAiRoot();
  const paragraphs: string[] = [];
  const listItems: string[] = [];
  const citations: {
    title: string;
    url: string;
    domain: string;
    snippet?: string;
    position: number;
    isYourSite?: boolean;
  }[] = [];
  const inlineLinks: { text: string; url: string; domain: string }[] = [];
  const citationSeen = new Set<string>();

  let containerHint: string | undefined;
  let rawText: string | undefined;

  if (aiRoot) {
    const { root, hint } = aiRoot;
    containerHint = hint;
    rawText = textOf(root).slice(0, 8000);

    root.querySelectorAll("p").forEach((p) => {
      const t = textOf(p);
      if (t.length > 20) paragraphs.push(t);
    });
    root.querySelectorAll("li").forEach((li) => {
      const t = textOf(li);
      if (t.length > 8) listItems.push(t);
    });

    root.querySelectorAll("a[href]").forEach((a) => {
      const url = normUrl(a.getAttribute("href") ?? "");
      if (!url) return;
      const linkText = textOf(a);
      if (linkText.length > 2) {
        inlineLinks.push({ text: linkText, url, domain: domainOf(url) });
      }
    });

    root.querySelectorAll("a[href]").forEach((a) => {
      const url = normUrl(a.getAttribute("href") ?? "");
      if (!url || citationSeen.has(url)) return;
      const card = a.closest("div[data-hveid]") ?? a.closest(".MjjYud") ?? a;
      const title =
        textOf(card.querySelector("h3")) ||
        textOf(a.querySelector("span")) ||
        textOf(a);
      if (title.length < 3) return;
      citationSeen.add(url);
      const snippet = textOf(
        card.querySelector(".VwiC3b, .IsZvec, .st") ?? null,
      );
      citations.push({
        position: citations.length + 1,
        title: title.slice(0, 200),
        url,
        domain: domainOf(url),
        snippet: snippet.slice(0, 280) || undefined,
      });
    });
  } else {
    warnings.push("ai_overview_root_not_found");
  }

  if (compareUrl) {
    citations.forEach((c) => {
      c.isYourSite = samePage(c.url, compareUrl);
    });
  }

  const yourSiteCitationIndex =
    citations.find((c) => c.isYourSite)?.position ?? null;

  const relatedQuestions: string[] = [];
  document.querySelectorAll("[data-q], .related-question-pair span").forEach((el) => {
    const t = textOf(el);
    if (t.endsWith("?") && t.length > 12 && t.length < 120) {
      if (!relatedQuestions.includes(t)) relatedQuestions.push(t);
    }
  });

  const organic: {
    rank: number;
    title: string;
    url: string;
    snippet: string;
    domain: string;
  }[] = [];
  const organicSeen = new Set<string>();
  const searchRoot = document.querySelector("#search") ?? document.body;
  searchRoot.querySelectorAll("a[href] h3").forEach((h3) => {
    const a = h3.closest("a[href]");
    if (!a) return;
    const url = normUrl(a.getAttribute("href") ?? "");
    if (!url || organicSeen.has(url)) return;
    organicSeen.add(url);
    const block = a.closest(".MjjYud") ?? a.parentElement;
    const snippetEl =
      block?.querySelector(".VwiC3b, .IsZvec, .st, span[class*='st']") ?? null;
    organic.push({
      rank: organic.length + 1,
      title: textOf(h3),
      url,
      snippet: textOf(snippetEl).slice(0, 300),
      domain: domainOf(url),
    });
  });

  let yourUrlRank: number | null = null;
  if (compareUrl) {
    const hit = organic.find((o) => samePage(o.url, compareUrl));
    yourUrlRank = hit?.rank ?? null;
  }

  return {
    aiOverview: {
      present: !!aiRoot,
      headline: aiRoot ? "AI Overview" : undefined,
      paragraphs,
      listItems,
      citations: citations.slice(0, 12),
      inlineLinks: inlineLinks.slice(0, 20),
      relatedQuestions: relatedQuestions.slice(0, 8),
      containerHint,
      rawText,
      yourSiteCited: yourSiteCitationIndex != null,
      yourSiteCitationIndex,
    },
    organic: organic.slice(0, 10),
    yourUrlRank,
    warnings,
  };
}
