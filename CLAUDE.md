# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev          # start with nodemon + pino-pretty (hot reload)
pnpm start        # production start
pnpm test         # run all Mocha tests (requires a real browser — no mocks)
pnpm lint         # ESLint + Prettier check
pnpm lint:fix     # auto-fix lint/format issues
pnpm bundle:api   # bundle api.template.yml → api.yml (run after editing OpenAPI specs)
```

Run a single test file:
```bash
npx mocha test/hello/hello.test.js --exit
```

## Architecture

**ESM-only** (`"type": "module"` in package.json). Node 22, pnpm 9.

### Request lifecycle

```
routes.js → controller → service → puppeteer/instance.js (shared browser)
```

- **`server/routes.js`** — mounts all routers under `/api/v1`
- **`server/api/controllers/<feature>/`** — thin handler + router files; pass work to services
- **`server/api/services/<feature>/`** — scraping logic; always calls `getBrowser()` and opens/closes pages
- **`server/utils/puppeteer/instance.js`** — single shared browser instance, launched at startup (`index.js`), auto-relaunches on disconnect

### OpenAPI validation

All requests and (optionally) responses are validated by `express-openapi-validator` against `server/common/api.yml`. **This file is generated** — edit the source files instead:

- `server/common/api.template.yml` — root spec with `$ref` pointers
- `server/common/openapi/<feature>/paths/` and `schemas/` — individual YAML fragments

After editing any YAML, run `pnpm bundle:api` to regenerate `api.yml`.

### Adding a new endpoint

1. Add path YAML to `server/common/openapi/<feature>/paths/` and schema YAMLs alongside it.
2. Reference the path from `api.template.yml`.
3. Run `pnpm bundle:api`.
4. Create `server/api/controllers/<feature>/` (controller + router).
5. Create `server/api/services/<feature>/` (scraping logic using `getBrowser()`).
6. Mount the router in `server/routes.js`.

### Optional utilities (pre-wired, env-gated)

| Utility | File | Required env vars |
|---|---|---|
| Puppeteer helpers | `server/utils/puppeteer/helpers.js` | — |
| CAPTCHA solving (2Captcha) | `server/utils/captcha/solver.js` | `TWO_CAPTCHA_API_KEY` |
| S3 uploads | `server/utils/storage/s3Client.js` | `AWS_*` vars |
| SQS task enqueueing | `server/utils/sqs/enqueueTask.js` | `SQS_QUEUE_URL`, `AWS_REGION` |

### Puppeteer configuration

- Uses `puppeteer-extra` with the **stealth plugin** (applied once at module load in `instance.js`).
- `BROWSER_HEADLESS=true` → headless mode; any other value → headed (useful for local debugging).
- Docker runtime sets `PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium` to use the system Chromium instead of the bundled one.

### Logging

Pino logger at `server/common/logger.js`. Use `l.info / l.warn / l.error`. In dev, pipe through `pino-pretty` via `pnpm dev`.

### Code style

Prettier (single quotes, trailing commas, 80-char print width) enforced via ESLint. Run `pnpm lint:fix` before committing.
