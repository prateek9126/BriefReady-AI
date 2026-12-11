# BriefReady Architecture & Deployment Guide

## Storage Architecture
BriefReady uses **Node.js + Express.js + Atomic Persistent JSON Files** (`server/data/*.json`) via `server/storage/jsonStore.js`.

- **Permanent Storage (`server/data/`)**:
  - `users.json` (hashed passwords via `bcryptjs`, profiles)
  - `projects.json` (user-scoped projects, verbatim original client messages, requirements, evidence, dependencies, living briefs, questions)
  - `baselines.json` (locked `Scope v1.0` snapshots)
  - `scopeChanges.json` (Scope-Shield Diff logs)
  - `historicalBriefs.json` (reference dataset for ML fallback recommendations)
  - `auditLogs.json` (per-user activity trail)
  - `reviews.json` (submitted feedback and clearly labeled sample demonstration reviews)
- **Browser `localStorage` Usage**:
  - Used **only** for temporary unsaved `New Audit` draft recovery (`briefready_temp_new_audit_draft_v1`) and UI preferences (`briefready_ui_prefs_v1`).
  - JWT session tokens are stored in `HttpOnly` cookies (`briefready_session`) and **never** in `localStorage`.

## Local Development
1. Copy `.env.example` to `.env` and set a strong `JWT_SECRET`.
2. Start the persistent JSON Express backend:
   ```bash
   npm run dev:server
   ```
3. In a second terminal, start the React + Vite frontend:
   ```bash
   npm run dev
   ```

## Production Deployment
- **Frontend (Vercel)**:
  - Deploy the Vite React frontend (`npm run build` -> `dist/`) to Vercel.
  - Set `VITE_API_BASE_URL=https://your-backend-domain.com/api` in Vercel environment variables.
- **Backend (Persistent Writable Disk Required)**:
  - Deploy `server/index.js` (`npm run start`) to a Node.js host with a **persistent writable disk** mounted at `DATA_DIR` (e.g., Render Disk, Railway Volume, Fly.io Volume, or a VPS).
  - **Important**: Do **not** deploy the Express JSON backend to ephemeral Vercel Serverless Functions, because serverless filesystems are stateless/ephemeral and will not preserve `server/data/*.json` across restarts.
  - Set `CORS_ORIGIN` on the backend to your Vercel frontend URL (`https://your-app.vercel.app`) and set `NODE_ENV=production`.
