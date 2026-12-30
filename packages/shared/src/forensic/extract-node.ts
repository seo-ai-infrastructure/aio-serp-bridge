import type { ExtractedNode } from "./types.js";

export function extractNodeData(arr: unknown): ExtractedNode {
  const data: ExtractedNode = {
    title: null,
    snippet: null,
    url: null,
    domain: null,
    mid: null,
    coords: null,
    syntheticQuery: null,
  };

  function walk(node: unknown): void {
    if (!node) return;
    if (typeof node === "string") {
      if (/^https?:\/\//i.test(node) && !data.url && !node.includes("gstatic")) {
        data.url = node;
      } else if (node.startsWith("/g/") && !data.mid) {
        data.mid = node;
      }
      return;
    }
    if (Array.isArray(node)) {
      if (
        node.length >= 4 &&
        typeof node[0] === "string" &&
        typeof node[1] === "string" &&
        typeof node[2] === "string" &&
        node[2].includes("gstatic.com/faviconV2")
      ) {
        if (!data.title) data.title = node[0];
        if (!data.snippet) data.snippet = node[1];
        if (typeof node[3] === "string") data.domain = node[3];
      }

      if (
        node.length >= 4 &&
        typeof node[0] === "string" &&
        node[0].startsWith("/g/") &&
        typeof node[1] === "number" &&
        typeof node[2] === "number"
      ) {
        data.mid = node[0];
        data.coords = { lng: node[1], lat: node[2] };
      }

      if (
        node.length >= 6 &&
        typeof node[0] === "string" &&
        node[0].startsWith("/g/") &&
        typeof node[5] === "string" &&
        node[5].length > 3
      ) {
        data.syntheticQuery = node[5];
      }

      for (const item of node) walk(item);
    }
  }

  walk(arr);
  return data;
}
