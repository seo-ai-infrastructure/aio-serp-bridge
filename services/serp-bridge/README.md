# SERP bridge (CloakBrowser)

HTTP service for live Google search rendering, forensic capture, and hosted page fetch (`POST /fetch-page`) used as a worker ingest fallback when datacenter fetch / Browser Rendering is blocked.

## Local development

```bash
cd services/serp-bridge
npm install
APP_SECRET=dev-secret-change-me BRIDGE_SECRET=dev-bridge-secret npm run dev
```

Default port: **9321** (`PORT` or `SERP_BRIDGE_PORT`).

### Routes

| Route | Auth | Description |
| --- | --- | --- |
| `GET /health` | none | Liveness; reports proxy + fetch config |
| `POST /fetch-page` | `x-bridge-secret` or Bearer (`BRIDGE_SECRET`) | Load a URL in CloakBrowser |
| `POST /forensic` | `x-app-secret` (`APP_SECRET`) | Live forensic dossier |
| `POST /search` | `x-app-secret` (`APP_SECRET`) | Google SERP HTML capture |

`POST /fetch-page` body:

```json
{
  "url": "https://example.com/page",
  "waitFor": 1500,
  "timeoutMs": 45000
}
```

Response: `{ finalUrl, status, title, html, text }`.

`POST /search` body:

```json
{
  "query": "riverside personal injury lawyer",
  "region": "US",
  "language": "en",
  "compareUrl": "https://example.com/page",
  "headless": true,
  "humanize": true
}
```

## Deploy on Railway

1. Create a service from this repo with root directory at the monorepo root (Dockerfile path: `services/serp-bridge/Dockerfile`, or use `services/serp-bridge/railway.toml`).
2. Set variables below. Railway injects `PORT`; do not hardcode the listen port.
3. **Sizing:** use at least **2 vCPU** and **2–4 GB RAM** (Chromium is memory-heavy). No persistent volume is required; CloakBrowser caches its binary under `~/.cloakbrowser` on ephemeral disk.
4. First boot may take longer while the stealth Chromium binary downloads (~200MB).

### Required environment variables (hosted fetch)

| Variable | Purpose |
| --- | --- |
| `BRIDGE_SECRET` | Shared secret for `POST /fetch-page` (worker sends `x-bridge-secret`) |
| `APP_SECRET` | Shared secret for `/forensic` and `/search` (web dashboard forensic live) |

### Optional

| Variable | Purpose |
| --- | --- |
| `PROXY_URL` | Residential proxy, e.g. `http://user:pass@host:port` (recommended for blocked sites) |
| `FETCH_CONCURRENCY` | Max simultaneous page loads (default `2`, max `8`) |
| `CLOAK_HEADLESS` | Set `0` to run headed (usually needs Xvfb in Docker; default headless `1`) |
| `CLOAK_HUMANIZE` | Set `0` to disable humanization (default on) |
| `CLOAKBROWSER_LICENSE_KEY` | CloakBrowser Pro license, if used |
| `PORT` | Set by Railway |

## Worker integration

On the Cloudflare worker, set:

- `SERP_BRIDGE_FETCH_URL` — public base URL of this service (no trailing slash), e.g. `https://your-service.up.railway.app`
- `BRIDGE_SECRET` — same value as on the bridge

When plain fetch and Browser Rendering fail or return a browser error page, ingest calls `/fetch-page` and records `last_ingest_path = cloak`.