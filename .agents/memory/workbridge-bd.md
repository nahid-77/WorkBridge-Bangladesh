---
name: WorkBridge BD project
description: Architecture decisions and non-obvious patterns for the WorkBridge BD employment platform
---

## Auth
- JWT is HMAC-SHA256 over base64url, no external library. Secret from `SESSION_SECRET` env var.
- Token stored in localStorage as `workbridge_token`.
- `custom-fetch.ts` in `lib/api-client-react` already injects the token into every API call via `Authorization: Bearer` header — no extra setup needed.
- `useGetMe` is called with `enabled: !!token` in AuthContext to load user on app start.

## AI Counselor (SSE)
- Uses `@google/genai` SDK (`gemini-2.5-flash`) with `generateContentStream`.
- DO NOT use the generated `useSendAiMessage` hook — it can't handle SSE. Always use raw `fetch()` with `ReadableStream` on the client.
- System prompt is Bangladesh career counseling focused — references BGMEA, BCS exam, IELTS, local sectors.
- SSE format: `data: {"content": "..."}` chunks, then `data: {"done": true}` to signal end.

## DB Schema
- 5 tables: users, jobs, applications, activity, ai_messages + ai_conversations
- `application_count` on jobs is updated via SQL `count(*) + 1` trigger in the applications route (not a DB trigger).
- `activity` table is append-only — written on job_posted, application_submitted, hired events.

## Analytics
- District heatmap blends real DB hired counts with hardcoded baselines per district (Dhaka=450, Chattogram=280) so map is never empty.
- All analytics endpoints are unauthenticated — needed for landing page stat ticker.
- `goal8Score` is a derived formula: `(totalEmployed/100)*15 + (districtsActive*2)`, capped at 100.

**Why:** These formulas were chosen to produce realistic-looking SDG progress without requiring a separate reporting data model.
