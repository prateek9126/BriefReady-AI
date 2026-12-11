# BriefReady — Evidence-Anchored Project Brief Review & Scoping Pipeline

**BriefReady** is an AI-powered SaaS platform that converts messy client conversations (WhatsApp, Slack, email, and meeting notes) into verified, quote-anchored project briefs and immutable scope baselines for freelancers, developers, contractors, and digital agencies.

Built by **Team Black Rocket**.

---

## Problem Statement
Freelancers and digital agencies routinely start projects from fragmented chats containing vague timelines (*"ASAP"*, *"quickly"*), undefined deliverables (*"some pages"*), and unstated technical dependencies (*hosting, admin roles, payment provider*). This leads to unpaid rework, scope disputes, and wasted discovery hours—while generic AI summarizers often hallucinate requirements that the client never agreed to.

## Proposed Solution
BriefReady introduces an **Evidence-Anchored Two-Pass AI Audit Engine** paired with a **TF-IDF ML Recommendation Fallback** and **Scope-Shield Diffing**:
- **Zero Hallucination:** Every `CONFIRMED` requirement must anchor to an exact verbatim substring and character offset inside the preserved original client message, with negation and hedging context checks.
- **Strict Category Separation:** Strictly separates `CONFIRMED` (green), `UNCLEAR` (amber), `MISSING` (red), and `ML-ASSUMED DEFAULT` (purple). Missing items cannot become client-confirmed without recorded client evidence or explicit client approval.
- **Unresponsive Client Loops:** Turns ambiguities into one-click WhatsApp/Slack or Formal Email prompts, or applies TF-IDF historical defaults marked `ML-Assumed Default`.
- **Immutable Scope Baselines & Diffs:** Locks `v1.0` → `v1.1` → `v2.0` baselines and detects additions, removals, and modifications in follow-up messages.

---

## Features
- **Public Dark-Theme SaaS Landing Page:** Hero with interactive laptop mockup, About Us pipeline illustration, 10-feature grid, 6-stage animated workflow, Team Black Rocket showcase, 11-step interactive product walkthrough, and live Feedback & Review carousel.
- **Light-Mode Internal Dashboard:** Collapsible sidebar with `New Audit`, `Active Audit`, `Living Brief`, `Question Queue`, `Scope-Shield Diff`, `ML Recommendations`, `Dependency Radar`, `Audit History`, `Integration Hub`, `Project Analytics` (Recharts), and `Settings`.
- **Two-Pass AI Extraction & Evidence Mapping:** Input noise normalization (preserving exact raw input), optional configurable server-side LLM + deterministic rule fallback, negation/uncertainty guardrails, overlapping/repeated highlight intervals, and dynamic SVG trace lines.
- **Export System:** Live preview and downloadable **PDF** (`jsPDF`), **Markdown (`.md`)**, and **Plain Text (`.txt`)** briefs with Confirmed Facts and ML-Assumed Defaults visually separated.
- **Shareable Client Approval System:** Expiring, revocable tokenized links (`/client-review/:token`) enabling clients to answer questions, approve/reject assumptions, request changes, and digitally sign off final scope with timestamps.

---

## Technology Stack
- **Frontend:** React.js 19, Vite 8, Tailwind CSS v4, Framer Motion, Lucide React, Recharts, jsPDF, React Router DOM
- **Backend:** Node.js, Express.js 5, Zod validation, `bcryptjs`, `jsonwebtoken` (`HttpOnly` cookie sessions), `helmet`, `cors`, `express-rate-limit`
- **ML Pipeline:** Lightweight pure-Node.js TF-IDF + Cosine Similarity matcher (`server/services/ml/tfidfMatcher.js`)
- **Permanent Storage:** Atomic persistent JSON file storage (`server/storage/jsonStore.js` using `fs/promises` + per-collection write queues + temp-file rename). Browser `localStorage` is used strictly for temporary unsaved `New Audit` drafts and UI preferences.

---

## System Architecture
```text
┌─────────────────────────────┐        HTTP / Credentials (HttpOnly JWT)        ┌─────────────────────────────────────┐
│   React + Vite Frontend     │ ──────────────────────────────────────────────► │   Node.js + Express REST API        │
│   - Dark Landing Page (/)   │                                                 │   - Helmet, CORS, Rate Limiting     │
│   - Light Workspace (/dash) │ ◄────────────────────────────────────────────── │   - Zod Schemas + Auth Middleware   │
│   - Client Review Portal    │                                                 │   - Two-Pass AI Engine + TF-IDF ML  │
└─────────────────────────────┘                                                 └──────────────────┬──────────────────┘
                                                                                                   │ Atomic fs/promises
                                                                                                   ▼
                                                                                ┌─────────────────────────────────────┐
                                                                                │ Persistent JSON Storage (DATA_DIR)  │
                                                                                │ users, projects, baselines, reviews │
                                                                                │ scopeChanges, shareTokens, logs     │
                                                                                └─────────────────────────────────────┘
```

---

## Folder Structure
```text
├── server/
│   ├── config/env.js
│   ├── controllers/        # auth, project, ml, approval, review, analytics
│   ├── data/               # Persistent JSON collections (*.json)
│   ├── middleware/         # JWT auth, rate limiting, validation, errors
│   ├── routes/             # Express routers
│   ├── services/
│   │   ├── ai/             # inputProcessor, categoryTemplates, llmClient, twoPassEngine
│   │   └── ml/             # tfidfMatcher.js
│   ├── storage/            # jsonStore.js (atomic writes) & seedData.js
│   ├── validators/         # Zod request schemas
│   ├── app.js              # Express app factory
│   └── index.js            # Server entrypoint
├── src/
│   ├── components/         # Phase 1 dark landing sections & 11-step DemoModal
│   ├── dashboard/          # Phase 2/3 light workspace, ExportModal, ShareModal
│   ├── pages/              # Public ClientReviewPage (/client-review/:token)
│   ├── services/api.js     # Frontend REST API client
│   └── App.jsx             # Router configuration
├── tests/briefready.test.mjs
├── postman/BriefReady.postman_collection.json
├── Dockerfile
├── docker-compose.yml
├── vercel.json
└── render.yaml
```

---

## Installation & Local Execution
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` and set a strong `JWT_SECRET`.
3. **Start the persistent JSON backend (Port `4500`):**
   ```bash
   npm run dev:server
   ```
4. **Start the React + Vite frontend (Port `5173`):**
   ```bash
   npm run dev
   ```
5. **Run automated tests, build, and lint:**
   ```bash
   npm test
   npm run build
   npm run lint
   ```

### Seeded Demo Account
- **Email:** `alex@briefready.dev`
- **Password:** `BriefReady#2026`

---

## Environment Variables (`.env.example`)
| Variable | Description | Default |
|---|---|---|
| `PORT` | Express backend port | `4500` |
| `JWT_SECRET` | Secret for signing HttpOnly session JWTs | *(set in `.env`)* |
| `JWT_EXPIRES_IN` | Session token expiration | `7d` |
| `CORS_ORIGIN` | Allowed frontend origins (comma-separated) | `http://localhost:5173` |
| `DATA_DIR` | Writable directory for persistent JSON storage | `./server/data` |
| `LLM_API_URL` | Optional OpenAI-compatible chat completions URL | *(empty = rule fallback)* |
| `LLM_API_KEY` | Optional server-side LLM API key (never exposed to frontend) | *(empty)* |
| `LLM_MODEL` | Optional LLM model name | `gpt-4o-mini` |

---

## API Documentation
Import [postman/BriefReady.postman_collection.json](postman/BriefReady.postman_collection.json) for interactive testing:
- `GET /api/health` — Backend & JSON storage diagnostics
- `POST /api/auth/register` | `POST /api/auth/login` | `POST /api/auth/logout` | `GET /api/auth/me` | `PUT /api/auth/profile`
- `GET /api/projects` | `POST /api/projects/audit` | `GET/PUT/DELETE /api/projects/:id`
- `PATCH /api/projects/:id/requirements/:reqId` — Requirement edit, ML-Assumed tagging, or evidence-verified confirmation
- `POST /api/projects/:id/questions/:questionId/resolve` — Record & verify client reply
- `GET /api/projects/:id/baselines` | `POST /api/projects/:id/baseline/lock` | `POST /api/projects/:id/scope-diff` | `PATCH /api/projects/:id/scope-changes/:changeId`
- `GET /api/projects/:id/share-links` | `POST /api/projects/:id/share-links` | `DELETE /api/projects/:id/share-links/:tokenId`
- `GET /api/client-review/:token` | `POST /api/client-review/:token/respond`
- `GET /api/ml/historical-briefs` | `POST /api/ml/historical-briefs` | `GET /api/ml/recommendations/:projectId` | `PATCH /api/ml/recommendations/:projectId/:recId`
- `GET /api/reviews` | `POST /api/reviews` | `PATCH /api/reviews/:id/moderate`
- `GET /api/analytics/summary`

---

## Deployment Instructions
1. **Frontend on Vercel:**
   - Connect your GitHub repo to Vercel using `vercel.json`.
   - Set `VITE_API_BASE_URL=https://your-render-backend.onrender.com/api`.
2. **Backend on Render / Railway / Docker (Persistent Disk Required):**
   - Deploy `server/index.js` using `render.yaml` or `docker-compose.yml` with a persistent volume mounted at `DATA_DIR` (`/opt/render/project/src/server/data` or `/app/server/data`).
   - Do **not** deploy the backend to stateless Vercel Serverless Functions because JSON storage requires a persistent writable disk across restarts.
   - Set `NODE_ENV=production`, a strong `JWT_SECRET`, and `CORS_ORIGIN=https://your-vercel-app.vercel.app`.

---

## Team Black Rocket
- **Bineet Badhani** — Team Leader & Lead Architect
- **Prateek Kumar** — Frontend & Interactive UI
- **Harsh Kumar** — Backend Rules & QA Testing
- **Refha Mukhtar** — UX Design, Research & Documentation
