# Animal Heart storefront (`web/frontend`)

Next.js 15 (App Router) storefront for animalheart.in. It has **no database access**: every page loads its data
from the Flask API in [`web/backend`](../backend) (contract: [`web/backend/API.md`](../backend/API.md)).

- Server components call the API through `src/lib/api.ts` (base URL `API_URL`). Requests that depend on the visitor
  (header, product page viewer, grooming, account, checkout, order / booking receipts) forward the browser's `Cookie`
  header and are never cached; catalogue reads (`/api/home`, `/api/shop`, `/api/config`) revalidate every 60 s.
  An API 404 renders the not-found page.
- The browser only calls same-origin `/api/*` and `/media/*`; `next.config.ts` rewrites them to `API_URL`, so the
  `ah_session` cookie set by the API is first-party on the storefront domain.
- Pure helpers the UI needs (IST time formatting, store constants, delivery zones / fee / same-day promise,
  grooming sizes / slots / prices, status labels, policy text) live in `src/lib/shared/` and mirror the backend rules.
  Response types are in `src/lib/types.ts`.
- Catalogue photos (`/products/*.jpg`) and site images are in `public/`. Images are served unoptimised
  (`images.unoptimized`) because Cloudflare has no Next image optimiser.

## Run locally

```bash
# 1. API on :5000 (see web/backend/README.md)
cd web/backend && .venv/bin/flask --app wsgi run -p 5000 --debug

# 2. Storefront on :3000
cd web/frontend
cp .env.example .env.local          # API_URL=http://127.0.0.1:5000
npm install
npm run dev                         # http://localhost:3000
```

The API only accepts POSTs from origins in its `FRONTEND_ORIGIN` (default `http://localhost:3000`); add your dev
origin there if you use another port.

## Deploy to Cloudflare (Workers via OpenNext)

Built with [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare) (`open-next.config.ts`, `wrangler.jsonc`
with `nodejs_compat`).

| Script | What it does |
|---|---|
| `npm run cf-build` | `next build` + OpenNext bundle into `.open-next/` |
| `npm run preview` | build, then run the Worker locally with wrangler |
| `npm run deploy` | build, then `wrangler deploy` |

From your machine: `npx wrangler login`, then `API_URL=https://pro.animalheart.in npm run deploy`.

From the Cloudflare dashboard (Workers & Pages → Create → Import a repository, pick this repo):

- Root directory: `/` of this repo (`web/frontend` if you connect the whole monorepo)
- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`
- Build variable: `API_URL=https://pro.animalheart.in` (rewrites are fixed at build time)
- Runtime variable: `API_URL` is already set in `wrangler.jsonc` → `vars`
- Runtime secret: `PROXY_SECRET` (`npx wrangler secret put PROXY_SECRET`) = the API's `PROXY_SECRET`. `src/middleware.ts`
  (browser `/api/*`) and `src/lib/api.ts` (server calls) then pass the visitor IP (`CF-Connecting-IP`) as `X-AH-Client-IP`
  with `X-AH-Proxy-Secret`, so the API's per-IP rate limits apply per visitor instead of to the whole site.
- Custom domains: add `animalheart.in` (and `www.animalheart.in` if wanted) under the Worker's Settings → Domains & Routes.

On the API (PythonAnywhere) set `FRONTEND_ORIGIN=https://animalheart.in,https://www.animalheart.in` so the
storefront's POSTs pass the CSRF check, `PROXY_HOPS=1` (PythonAnywhere's proxy only) and the same `PROXY_SECRET`.
