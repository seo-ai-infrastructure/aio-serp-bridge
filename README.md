# aio-serp-bridge

Cloak Browser fetch bridge for AIO Optimizer. Built from the repo root with `services/serp-bridge/Dockerfile`.

Runtime variables (set on the host, never committed): `BRIDGE_SECRET`, `PROXY_URL`, `FETCH_CONCURRENCY`.

Endpoints: `GET /health`, `POST /fetch-page` (header `x-bridge-secret`).
