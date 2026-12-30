(function auditAiOverview() {
  console.log("🔍 Scanning DOM for AI Overview Components & Grounding Streams...");

  // 1. Spec-compliant HTML entity decoder
  const entityDecoder = document.createElement('textarea');
  function decodeEntities(str) {
    if (!str) return '';
    entityDecoder.innerHTML = str;
    return entityDecoder.value;
  }

  // 2. Pure JS Schema-Agnostic Protobuf Wire Decoder
  function decodeProtobufWire(base64Str) {
    if (!base64Str || typeof base64Str !== 'string') return null;
    let b64 = base64Str.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';

    let binaryString;
    try {
      binaryString = atob(b64);
    } catch {
      return null;
    }

    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const results = {};
    let offset = 0;

    function readVarint() {
      let result = 0n;
      let shift = 0n;
      while (offset < bytes.length) {
        const b = BigInt(bytes[offset++]);
        result |= (b & 0x7Fn) << shift;
        if (!(b & 0x80n)) break;
        shift += 7n;
      }
      return Number(result);
    }

    while (offset < bytes.length) {
      const key = readVarint();
      const fieldNumber = key >> 3;
      const wireType = key & 0x07;

      if (wireType === 0) {
        results[`field_${fieldNumber}`] = readVarint();
      } else if (wireType === 2) {
        const length = readVarint();
        const chunk = bytes.slice(offset, offset + length);
        offset += length;

        const str = new TextDecoder().decode(chunk);
        if (/^[\x20-\x7E]+$/.test(str)) {
          results[`field_${fieldNumber}`] = str;
        } else {
          try {
            const nested = decodeProtobufWire(btoa(String.fromCharCode(...chunk)));
            results[`field_${fieldNumber}_nested`] = nested || Array.from(chunk).map(b => b.toString(16).padStart(2, '0')).join('');
          } catch {
            results[`field_${fieldNumber}_hex`] = Array.from(chunk).map(b => b.toString(16).padStart(2, '0')).join('');
          }
        }
      } else if (wireType === 1) {
        offset += 8;
      } else if (wireType === 5) {
        offset += 4;
      } else {
        break;
      }
    }
    return results;
  }

  // 3. Helper to recursively unpack candidate node structures
  function extractNodeData(arr) {
    const data = {
      title: null,
      snippet: null,
      url: null,
      domain: null,
      mid: null,
      coords: null,
      syntheticQuery: null
    };

    function walk(node) {
      if (!node) return;
      if (typeof node === 'string') {
        if (/^https?:\/\//i.test(node) && !data.url && !node.includes('gstatic')) {
          data.url = node;
        } else if (node.startsWith('/g/') && !data.mid) {
          data.mid = node;
        }
        return;
      }
      if (Array.isArray(node)) {
        // Snippet & Title standard block: [Title, Snippet, Favicon, Domain, ...]
        if (
          node.length >= 4 &&
          typeof node[0] === 'string' &&
          typeof node[1] === 'string' &&
          typeof node[2] === 'string' && node[2].includes('gstatic.com/faviconV2')
        ) {
          if (!data.title) data.title = node[0];
          if (!data.snippet) data.snippet = node[1];
          if (typeof node[3] === 'string') data.domain = node[3];
        }

        // Place entity structure: ["/g/...", lng, lat, "0x..."]
        if (
          node.length >= 4 &&
          typeof node[0] === 'string' && node[0].startsWith('/g/') &&
          typeof node[1] === 'number' && typeof node[2] === 'number'
        ) {
          data.mid = node[0];
          data.coords = { lng: node[1], lat: node[2] };
        }

        // Fan-out synthetic retrieval string: [MID, Hex, Coords, null, null, "query"]
        if (
          node.length >= 6 &&
          typeof node[0] === 'string' && node[0].startsWith('/g/') &&
          typeof node[5] === 'string' && node[5].length > 3
        ) {
          data.syntheticQuery = node[5];
        }

        for (const item of node) walk(item);
      }
    }

    walk(arr);
    return data;
  }

  // 4. Index candidate components via data-suuid
  const candidateComponents = new Map();
  document.querySelectorAll('[data-suuid]').forEach(el => {
    const suuid = el.getAttribute('data-suuid');
    if (!suuid) return;
    const [prefix, key] = suuid.split('|');
    if (!key) return;

    const lastHyphen = key.lastIndexOf('-');
    if (lastHyphen === -1) return;

    const parentUuid = key.slice(0, lastHyphen);
    const suffix = key.slice(lastHyphen + 1);

    if (!candidateComponents.has(parentUuid)) candidateComponents.set(parentUuid, []);
    candidateComponents.get(parentUuid).push({ el, prefix, suffix, suuid });
  });

  // 5. Build Citation Clusters from UI Trigger Buttons
  const triggerButtons = document.querySelectorAll('button[data-icl-uuid]');
  const aioClusters = [];

  triggerButtons.forEach((button, idx) => {
    const uuid = button.getAttribute('data-icl-uuid');
    if (!uuid) return;

    const passage = button.closest('li, div.n6owBd, article');
    const claimText = passage ? (passage.textContent || passage.innerText || '').replace(/\s+/g, ' ').trim() : '';
    const visibleLabel = button.getAttribute('aria-label') || button.textContent.trim();

    // Outbound link and click tracking
    const visibleAnchor = button.parentElement?.querySelector('a.PMDqCb, a.H23r4e, a[href]');
    const visibleUrl = visibleAnchor?.getAttribute('href') || null;
    const ping = visibleAnchor?.getAttribute('ping') || null;
    const ved = button.getAttribute('data-ved');
    const hveid = button.getAttribute('data-hveid');

    const candidatePool = [];
    const matchedComponents = candidateComponents.get(uuid) || [];

    for (const comp of matchedComponents) {
      const iterator = document.createNodeIterator(comp.el, NodeFilter.SHOW_COMMENT);
      let cNode;
      while ((cNode = iterator.nextNode())) {
        const val = cNode.nodeValue || '';
        if (!val.startsWith('TgQPHd|||')) continue;

        try {
          const decoded = decodeEntities(val.slice('TgQPHd|||'.length));
          const parsed = JSON.parse(decoded);
          const extracted = extractNodeData(parsed);

          // Positional metadata extraction from inner arrays
          const observedNumericTriplet = parsed[0]?.[1]?.[13] || null;
          const attestationHash = parsed[0]?.[1]?.[22] || null;
          const decodedAttestation = attestationHash ? decodeProtobufWire(attestationHash) : null;

          candidatePool.push({
            containerPrefix: comp.prefix,
            candidateIndex: comp.suffix,
            componentJsuid: comp.el.getAttribute('jsuid'),
            extracted,
            observedNumericTriplet: observedNumericTriplet ? {
              raw: observedNumericTriplet,
              timestampMicroseconds: observedNumericTriplet[0],
              parsedUtc: typeof observedNumericTriplet[0] === 'number' ? new Date(observedNumericTriplet[0] / 1000).toISOString() : null,
              param2: observedNumericTriplet[1],
              param3: observedNumericTriplet[2]
            } : null,
            attestationToken: {
              rawBase64: attestationHash,
              decoded: decodedAttestation
            }
          });
        } catch (err) {
          candidatePool.push({
            containerPrefix: comp.prefix,
            parseError: err.message
          });
        }
      }
    }

    // Check for attribution drift
    let attributionMismatch = false;
    let actualEntityMatch = null;

    if (visibleUrl && candidatePool.length > 0) {
      try {
        const visibleHost = new URL(visibleUrl).hostname.replace('www.', '');
        const matchesVisible = candidatePool.some(c => c.extracted?.url && c.extracted.url.includes(visibleHost));
        if (!matchesVisible && !visibleLabel.includes('Google')) {
          attributionMismatch = true;
        }

        // Scan passage proper nouns to see which candidate matches text
        const words = claimText.toLowerCase().split(/[^a-z0-9]/).filter(w => w.length > 4);
        actualEntityMatch = candidatePool.find(c => {
          const title = (c.extracted?.title || '').toLowerCase();
          const snip = (c.extracted?.snippet || '').toLowerCase();
          return words.some(w => title.includes(w) || snip.includes(w));
        }) || null;
      } catch {}
    }

    aioClusters.push({
      clusterIndex: idx + 1,
      uuid,
      claimText,
      visibleCitation: {
        label: visibleLabel,
        url: visibleUrl,
        ping,
        ved,
        hveid
      },
      audit: {
        candidatePoolSize: candidatePool.length,
        attributionMismatchFlag: attributionMismatch,
        apparentSupportingCandidate: actualEntityMatch ? {
          title: actualEntityMatch.extracted?.title,
          url: actualEntityMatch.extracted?.url,
          index: actualEntityMatch.candidateIndex
        } : "Matches Visible or Unresolved"
      },
      candidatePool
    });
  });

  // 6. Final Report Assembly
  const aioReport = {
    meta: {
      query: new URLSearchParams(window.location.search).get('q'),
      timestamp: new Date().toISOString(),
      url: window.location.href,
      totalClaimClusters: aioClusters.length
    },
    clusters: aioClusters
  };

  console.log("✨ AIO Forensic Audit Complete. Results:");
  console.dir(aioReport, { depth: null });
  window.__AIO_FORENSIC_DOSSIER__ = aioReport;
  return aioReport;
})();
