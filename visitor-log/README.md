# Visitor Log Worker

Cloudflare Worker for visitor analytics on jihochoi.github.io.

## Endpoints

- `/` — service status
- `/collect` — visitor log collection
- `/logs` — authenticated JSON API
- `/dashboard` — private visitor dashboard

## Cloudflare Bindings

- `VISITOR_LOGS` → KV namespace `visitor-logs`
- `ADMIN_TOKEN` → Worker Secret

## Retention

Logs are automatically deleted after 30 days.

## Deployment (Wrangler CLI)

Deploy from this directory — no more copy/paste into the dashboard.

```bash
cd visitor-log

# 1. one-time login
npx wrangler login

# 2. get the KV namespace id and paste it into wrangler.toml
npx wrangler kv namespace list

# 3. set the admin token secret (only needed once, or to rotate it)
npx wrangler secret put ADMIN_TOKEN

# 4. deploy
npx wrangler deploy
```

Worker URL: `https://visitor-log.jihochoi1993.workers.dev`

Live logs while debugging:

```bash
npx wrangler tail
```

Secrets (`ADMIN_TOKEN`) live in Cloudflare and are **never** stored in this
repository. Deploying does not overwrite existing secrets.

## Quick checks

```bash
# collect endpoint (should return 204)
curl -i -X POST \
    -H "Origin: https://jihochoi.github.io" \
    "https://visitor-log.jihochoi1993.workers.dev/collect"

# logs API (token supplied via env var — do NOT hardcode it)
curl -s \
    -H "Authorization: Bearer $ADMIN_TOKEN" \
    "https://visitor-log.jihochoi1993.workers.dev/logs" | jq
```
