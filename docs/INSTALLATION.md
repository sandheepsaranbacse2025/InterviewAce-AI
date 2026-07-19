# Installation Guide

## Option A — Docker Compose (recommended)

Requires Docker + Docker Compose.

```bash
git clone <your-fork-url> InterviewAce-AI
cd InterviewAce-AI
cp backend/.env.example backend/.env   # edit if you have an OpenAI key, etc.
docker compose up --build
```

- Frontend: http://localhost
- Backend API docs: http://localhost:8000/api/docs
- The backend container seeds the database automatically on first boot.
- Demo login: `admin@interviewace.ai` / `Admin@12345`

## Option B — Run locally without Docker

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # optional — defaults to local SQLite
python -m app.seed          # creates tables + demo data + admin account
uvicorn app.main:app --reload --port 8000
```

API docs will be live at http://localhost:8000/api/docs.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env        # points at http://localhost:8000/api/v1 by default
npm run dev
```

Visit http://localhost:5173.

## Enabling optional integrations

| Feature | Env var(s) | Behavior without it |
|---|---|---|
| Real AI interview responses/scoring | `OPENAI_API_KEY`, `OPENAI_MODEL` | Falls back to a deterministic rule-based interviewer/grader |
| Google OAuth login | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `/auth/google` returns 501 with setup instructions |
| Resume file storage on Cloudinary | `CLOUDINARY_URL` | Files are stored on local disk under `backend/uploads/` |
| PostgreSQL instead of SQLite | `DATABASE_URL` | Defaults to `sqlite:///./interviewace.db` |

## Running tests

```bash
cd backend
python -m pytest tests/ -q
```

## Common issues

- **`bcrypt`/`passlib` version errors** — this project pins `bcrypt==4.0.1`
  to avoid a known incompatibility with `passlib`'s bcrypt backend detection.
- **Port already in use** — change the `--port` flag for uvicorn, or the
  `server.port` in `frontend/vite.config.ts`.
