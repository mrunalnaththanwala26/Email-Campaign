# Email Marketing SaaS (scaffold)

Production-oriented monorepo for a scalable email marketing platform:

| Layer | Stack |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Chakra UI, React Router (**HashRouter**), TanStack Query & Table, React Hook Form, Recharts, React Quill |
| API | Express.js, TypeScript, Mongoose, JWT, Joi, Helmet, rate limiting, Swagger (`/api/v1/docs`) |
| Workers | Node worker consuming **RabbitMQ** (`email_exchange`, `email_send_queue`, `email_retry_queue`, `email_dlq`) |
| Data | MongoDB, optional Redis (cron leader lock) |
| Edge | Docker Compose, Nginx reverse proxy, PM2 example, GitHub Actions CI |

Architecture follows **Controller → Service → Repository** with **feature modules** under `backend/src/modules`.

## Repository layout

```
Email-Campaign/
├── backend/                 # Express API
│   └── src/
│       ├── modules/
│       │   ├── auth/        # Register, login, refresh, forgot/reset (sample)
│       │   ├── campaigns/   # CRUD + dispatch → RabbitMQ
│       │   ├── tracking/    # Open pixel
│       │   └── ai/          # OpenAI email generation
│       ├── queues/          # RabbitMQ topology + publisher
│       ├── scheduler/       # node-cron → scheduled campaigns → queue (+ Redis lock)
│       └── ...
├── worker/                  # Separate Node process: send + retries + DLQ
├── frontend/                # Vite SPA (HashRouter)
├── nginx/                   # SPA + `/api/*` proxy image
├── docker-compose.yml
├── ecosystem.config.js      # PM2: API cluster + worker instances
└── .github/workflows/ci.yml
```

RabbitMQ topology (declared by API publisher & worker):

- Exchange: `email_exchange` (topic)
- Routing keys: `email.send`, `email.retry`, `email.dlq`
- Retry queue uses TTL + DLX back to `email.send` for delayed retries

## Prerequisites

- Node.js **20+**
- MongoDB, RabbitMQ, (optional) Redis  
- Docker / Docker Compose (recommended)

## Quick start (Docker Compose)

From the repo root:

```bash
docker compose up --build
```

- SPA + API gateway: **http://localhost** (Nginx serves the built SPA and proxies `/api/v1` to the API)
- RabbitMQ UI: **http://localhost:15672** (`guest` / `guest`)
- MongoDB: `localhost:27017`

Compose injects **demo** JWT / encryption values. Replace with real secrets before any public deployment.

Configure SMTP / Gmail for the worker (see `worker/.env.example`). Without SMTP credentials the worker still consumes jobs but sends will fail until mail transport is configured.

### Frontend env (local dev)

Copy `frontend/.env.example` → `frontend/.env`:

- `VITE_API_BASE_URL` — default `http://localhost:4000/api/v1` when hitting the API directly; use `/api/v1` when the SPA is served behind the bundled Nginx image (Compose sets this at build time).

### Backend env

Copy `backend/.env.example` → `backend/.env` and adjust:

- `REDIS_URL` — optional; when unset, distributed cron locking is skipped (fine for single-node dev).
- `TRACKING_PUBLIC_URL` — public origin used in open-tracking pixel URLs inside HTML (must be reachable by recipients).
- `ENCRYPTION_KEY` — **64 hex chars** (32 bytes) for OAuth refresh tokens at rest.

## Local development (without Docker)

Terminal 1 — MongoDB / RabbitMQ / Redis must already be running.

```bash
cd backend
cp .env.example .env   # edit values
npm install
npm run dev            # http://localhost:4000/api/v1/health
```

Terminal 2 — worker:

```bash
cd worker
cp .env.example .env   # match DB_URI, RABBITMQ_URL, ENCRYPTION_KEY with backend
npm install
npm run dev
```

Terminal 3 — frontend:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev            # http://localhost:5173  (HashRouter → use #/ paths)
```

## Core API flows (samples implemented)

1. **Auth** — `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout` (protected), forgot/reset stubs.
2. **Campaigns** — CRUD under `/api/v1/campaigns` (JWT). `POST /api/v1/campaigns/:id/dispatch` publishes one RabbitMQ message per **contact × step**, with tracking pixel injected into HTML.
3. **Tracking** — `GET /api/v1/tracking/open/:token` returns a 1×1 GIF and records an open when a matching `EmailHistory` row exists.
4. **AI** — `POST /api/v1/ai/generate-email` (requires `OPENAI_API_KEY` on the API).
5. **Scheduler** — cron (UTC, every minute) loads `scheduled` campaigns due `scheduledAt <= now`, respects `skipWeekends`, uses Redis `SET NX` when Redis is configured, then calls the same dispatch path.

## PM2 (VPS / bare metal)

Build first, then start processes from the repo root:

```bash
cd backend && npm ci && npm run build
cd ../worker && npm ci && npm run build
cd ..
pm2 start ecosystem.config.js
```

Build the SPA separately (`cd frontend && npm ci && npm run build`) and point Nginx at `frontend/dist` using the supplied `nginx/default.conf` patterns.

## Security checklist (production)

- Rotate all demo secrets (`JWT_*`, `ENCRYPTION_KEY`, OAuth, SMTP).
- TLS termination at Nginx or a load balancer; set `trust proxy` appropriately.
- Tighten CORS (`CORS_ORIGIN`).
- Rate limits, IP allowlists for admin, and workload isolation for workers.
- Index review on MongoDB (owner + status + scheduled fields are indexed on campaigns).

## CI

GitHub Actions installs dependencies, runs `npm run build` for all three packages, then `docker compose build`. Add test scripts when you introduce Jest/Vitest suites.

## Extending this scaffold

Suggested next modules (folders mirror `backend/src/modules/*`):

- `contacts`, `groups`, `templates`, `emailAccounts` (Gmail OAuth2 flow + encrypted refresh storage), `history`, `analytics`, `webhooks`.

Each should follow the same controller / service / repository separation and enqueue work through `queues/email.producer.ts`.

---

This repository is an **architecture baseline** with working **Auth**, **Campaign dispatch → RabbitMQ → Worker**, **tracking pixel**, **AI route**, **cron scheduler**, **Docker**, **Nginx**, **PM2**, and **CI**. Extend business rules, tests, and UI modules for your product surface area.
