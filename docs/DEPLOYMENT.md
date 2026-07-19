# Deployment Guide

## Backend → Render (or any container host)

1. Push this repo to GitHub.
2. Create a new **Web Service** on Render, pointing at `backend/Dockerfile`.
3. Add environment variables from `backend/.env.example` (set a strong
   `JWT_SECRET_KEY`, real `DATABASE_URL` pointing at a managed Postgres
   instance, and `OPENAI_API_KEY` if you want live AI responses).
4. Set the start command override (if not using the Dockerfile CMD) to:
   ```
   python -m app.seed && uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
5. Add a managed PostgreSQL and Redis instance (Render, Supabase, Upstash,
   or similar) and point `DATABASE_URL` / `REDIS_URL` at them.

## Frontend → Vercel

1. Import the repo in Vercel, set the project root to `frontend/`.
2. Build command: `npm run build`, output directory: `dist`.
3. Set `VITE_API_BASE_URL` to your deployed backend's `/api/v1` URL.

## Google OAuth setup (optional)

1. Create OAuth 2.0 credentials in the [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Add your frontend origin to Authorized JavaScript origins.
3. Set `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` on the backend.
4. Implement token verification in `routers/auth.py::google_login` using
   `google-auth`'s `id_token.verify_oauth2_token` — the account
   creation/session-issuing logic is already wired up around that call site.

## Cloudinary setup (optional, for resume storage)

1. Create a free Cloudinary account and copy your `CLOUDINARY_URL`.
2. Set it as a backend env var.
3. In `routers/resume.py`, swap the local `open(...).write(...)` call for
   `cloudinary.uploader.upload(...)` and store the returned secure URL in
   `Resume.file_url`.

## GitHub Actions CI

`.github/workflows/ci.yml` runs backend pytest and a frontend type-check +
build on every push/PR to `main`. Extend it with a deploy step (Render/Vercel
CLI, or a `workflow_dispatch` trigger) once you've connected real hosting.

## Production checklist

- [ ] Rotate `JWT_SECRET_KEY` to a long random value (never reuse the demo default)
- [ ] Point `DATABASE_URL` at managed PostgreSQL, not SQLite
- [ ] Set `CORS_ORIGINS` to your real frontend domain(s) only
- [ ] Put the backend behind HTTPS (Render/most PaaS do this automatically)
- [ ] Configure `OPENAI_API_KEY` if you want live AI interview scoring
- [ ] Replace the subprocess code runner with a sandboxed execution service before accepting untrusted submissions at scale
