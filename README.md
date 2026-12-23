# Job Tracker Web

Production-style **Vue 3 + TypeScript** frontend for the
[Job Application Tracker API](../job-tracker-api) (Django REST Framework).
Track applications on a drag-and-drop kanban board, manage companies, and
schedule interview rounds — with JWT auth, filters/search, validated forms,
and loading/error/empty states throughout.

![CI](https://github.com/shahza-najeeb/job-tracker-web/actions/workflows/ci.yml/badge.svg)

## Features

- **Kanban board** — Saved → Applied → Screening → Interview → Offer (+ Rejected/Withdrawn), drag-and-drop status changes with optimistic updates and rollback on API failure
- **Auth** — register/login against the API's JWT endpoints, automatic access-token refresh, route guards
- **Companies & interviews** — full CRUD views linked to applications
- **Filters/search** — by text, status, work mode and source
- **Follow-up alerts** — applications whose follow-up date is due are surfaced on the board
- **Demo mode** — run with fictional data and no backend (`VITE_DEMO_MODE=true`), ideal for reviewers

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Vue 3 (Composition API, `<script setup>`) + TypeScript (strict) |
| Build | Vite 6 |
| State | Pinia |
| Routing | Vue Router 4 (lazy-loaded views, auth guard) |
| Styling | Tailwind CSS 3 |
| Tests | Vitest + Vue Test Utils |
| Quality | ESLint 9 (flat config) + Prettier, `vue-tsc` type-check |
| Delivery | Multi-stage Docker build → Nginx (SPA fallback, security headers), GitHub Actions CI |

## Architecture

```
src/
  api/         typed API client (JWT + refresh retry) and fictional demo data
  components/  KanbanBoard, ApplicationCard/Form, FilterBar, StatusBadge, StateMessage
  router/      routes + authentication guard
  stores/      Pinia stores: auth, tracker (board/filters/CRUD)
  types/       shared domain types mirroring the DRF serializers
  utils/       formatting + validation helpers
  views/       Board, Companies, Interviews, Login
```

The API contract mirrors the backend exactly: `POST /api/auth/register/`,
`POST /api/auth/token/` (+ `/refresh/`), and paginated CRUD on
`/api/applications/`, `/api/companies/`, `/api/interviews/`, plus
`GET /api/applications/stats/`.

## Quick start

```bash
npm install
cp .env.example .env

# Option A — demo mode, no backend needed
VITE_DEMO_MODE=true npm run dev

# Option B — against the Django API on :8000 (Vite proxies /api in dev)
npm run dev
```

Open http://localhost:5173.

## Scripts

```bash
npm run dev          # dev server with /api proxy to localhost:8000
npm run build        # type-check + production build
npm test             # Vitest unit/component tests
npm run lint         # ESLint
npm run format       # Prettier
npm run type-check   # vue-tsc
```

## Docker

```bash
docker compose up --build          # http://localhost:8080
VITE_DEMO_MODE=true docker compose up --build   # demo data build
```

## Environment

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | _(empty = same origin / dev proxy)_ | Base URL of job-tracker-api |
| `VITE_DEMO_MODE` | `false` | Fictional in-memory data, no backend |

No secrets belong in this repo — tokens are stored client-side only and
`.env` is git-ignored.

## Roadmap

- Application detail drawer with interview timeline
- CSV export and weekly follow-up digest view
- E2E tests (Playwright) against the demo-mode build
