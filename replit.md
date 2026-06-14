# WorkBridge BD

Bangladesh's digital employment bridge — connecting job seekers across all 8 divisions with employers, tracking SDG Goal 8 (Decent Work & Economic Growth) impact in real time.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/workbridge-bd run dev` — run the frontend (port 18830, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret, `GEMINI_API_KEY` — Google Gemini API key

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Wouter + TailwindCSS + shadcn/ui + Recharts
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- AI: Google Gemini (`gemini-2.5-flash`) via `@google/genai` with SSE streaming
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/` — DB schema: users, jobs, applications, activity, ai_conversations + ai_messages
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all routes)
- `lib/api-client-react/src/custom-fetch.ts` — Auth token injection (reads `workbridge_token` from localStorage)
- `artifacts/api-server/src/routes/` — All API routes: auth, jobs, applications, users, analytics, ai
- `artifacts/api-server/src/lib/auth.ts` — JWT (HMAC-SHA256) + password hashing
- `artifacts/workbridge-bd/src/lib/auth.tsx` — React AuthContext (reads localStorage token, calls `useGetMe`)
- `artifacts/workbridge-bd/src/pages/` — All pages: public + dashboard

## Architecture decisions

- JWT stored in localStorage as `workbridge_token`; injected as `Authorization: Bearer` header by `custom-fetch.ts` automatically — no React context needed for API calls
- Custom crypto-based JWT (HMAC-SHA256 over base64url) — no external JWT library dependency
- AI counselor uses SSE streaming with raw `fetch()` on the client (not the generated hook) — `gemini-2.5-flash` with a Bangladesh-specific career counseling system prompt
- District heatmap data blends real DB counts with realistic baseline numbers per district so the map is never empty
- Analytics endpoints are all unauthenticated (public read) for the landing page stat ticker

## Product

- **Landing page** — hero, live stats from DB, SDG Goal 8 showcase
- **Job board** — searchable/filterable list with district + category + type filters
- **Job detail** + application flow
- **Auth** — register (jobseeker/employer roles) + login
- **Dashboard** — overview stats, recent activity, applications management
- **Analytics** — district heatmap, SDG progress tracker, monthly employment charts
- **SDG Impact Calculator** — calculates income growth, families impacted, SDG contribution score
- **AI Career Counselor** — multi-turn chat with Gemini, Bangladesh-specific guidance, SSE streaming

## Seed credentials

- Jobseeker: `rahim@example.com` / `password123`
- Jobseeker: `nasrin@example.com` / `password123`
- Employer: `karim@textiles.com` / `password123`
- Employer: `hr@techdhaka.com` / `password123`
- Employer: `hr@greenbdagro.com` / `password123`

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- **Never use `console.log` in server code** — use `req.log` in route handlers, `logger` singleton elsewhere
- API routes must handle their full base path (`/api/...`) — the proxy does NOT strip the prefix
- `pnpm run build` needs workflow-provided `PORT`/`BASE_PATH` env vars; use `typecheck` for CI-style checks
- After DB schema changes: run `pnpm --filter @workspace/db run push` then restart the API server workflow

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
