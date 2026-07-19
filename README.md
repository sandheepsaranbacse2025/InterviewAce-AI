# InterviewAce AI

**Your Personal AI Interview Preparation Platform**

A full-stack platform to practice DSA, run AI-driven HR interviews, score
your resume against ATS systems, drill aptitude questions, and track your
readiness on one dashboard — built with FastAPI + PostgreSQL on the backend
and React 19 + TypeScript + Tailwind on the frontend.

![status](https://img.shields.io/badge/status-active-3ED598) ![license](https://img.shields.io/badge/license-MIT-6C7CFF) ![python](https://img.shields.io/badge/python-3.12-F5A623) ![node](https://img.shields.io/badge/node-20-F5A623)

## What's actually implemented

This is a real, runnable full-stack application — not a UI mockup. Everything
below works end-to-end against a live database, with tests to prove it:

- **Auth**: register, login (with daily streak tracking), JWT access + refresh
  tokens, forgot/reset password, `/auth/me`. Google OAuth is scaffolded and
  returns a clear 501 explaining how to finish wiring it up (see
  [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)) — verifying a real Google ID
  token requires credentials only you can provision.
- **Dashboard**: aggregated points, problems solved, interviews completed,
  streaks, global rank, and a live skill-breakdown bar chart.
- **Resume & ATS score**: upload a PDF/TXT resume, get a real heuristic ATS
  score (skill coverage, contact info, section detection, quantified impact,
  length), detected/missing skills, and concrete suggestions — works fully
  offline, no API key required.
- **Coding practice**: DSA problems with starter code, a timer, a real Python
  code runner graded against stored test cases, difficulty/topic/company
  filters, and submission history.
- **HR Interview AI**: a chat-based mock interviewer (HR / behavioral /
  technical modes) that asks follow-up questions and scores you on
  communication, confidence, and technical depth at the end. Runs on OpenAI
  if `OPENAI_API_KEY` is set, otherwise falls back to a deterministic
  rule-based interviewer so the whole flow still works.
- **Company-specific questions**: seeded question banks for Amazon, Google,
  Microsoft, Netflix, Apple, Meta, Infosys, TCS, and Zoho.
- **Aptitude practice**: quantitative/logical/verbal MCQs with instant
  correctness + explanations.
- **Leaderboard**: global ranking by total points.
- **Admin panel**: platform stats, user management (enable/disable/delete),
  and endpoints to add new coding problems / company questions.
- **Security**: bcrypt password hashing, JWT with refresh tokens, per-IP rate
  limiting, CORS allowlist, Pydantic input validation everywhere.
- **Tests**: 14 pytest tests covering auth, coding submission grading, and
  the ATS scoring service (`backend/tests/`).
- **CI**: GitHub Actions runs the backend test suite and a frontend
  type-check + build on every push.

### Honest gaps (and how to close them)

A few checkbox items from the original spec need external accounts/credentials
that only you can provide — the code is structured so wiring them in is a
localized change, not a rewrite:

| Feature | Status | To enable |
|---|---|---|
| Google OAuth login | Scaffolded, returns 501 | Add `GOOGLE_CLIENT_ID`/`SECRET`, implement `id_token.verify_oauth2_token` in `routers/auth.py` |
| Cloudinary resume storage | Falls back to local disk | Add `CLOUDINARY_URL`, swap the upload call in `routers/resume.py` |
| Voice input for interviews | Not implemented (text chat only) | Add the Web Speech API / a speech-to-text call in `HRInterview.tsx` |
| Multi-language code execution | Python only | Extend `code_execution_service.py` with more language runners |
| Email delivery for verification/reset | Logged to console in dev | Wire `routers/auth.py` to SendGrid/SES |

## Tech stack

**Frontend** — React 19, TypeScript, Vite, TailwindCSS, Framer Motion, React Router, Axios, React Hook Form, Chart-ready design system, lucide-react icons.
**Backend** — Python, FastAPI, Pydantic v2, SQLAlchemy 2.0, JWT (python-jose), Passlib/bcrypt, slowapi rate limiting.
**Database** — PostgreSQL in production (Docker Compose), SQLite by default for zero-setup local dev.
**AI** — OpenAI API, swappable via `app/services/ai_service.py`, with an offline fallback.
**Deployment** — Docker, Docker Compose, Nginx, GitHub Actions, Vercel (frontend), Render (backend).

## Quick start

```bash
docker compose up --build
```

Then open http://localhost. Demo login: `admin@interviewace.ai` / `Admin@12345`.

For local (non-Docker) setup, see **[docs/INSTALLATION.md](docs/INSTALLATION.md)**.

## Documentation

- [docs/INSTALLATION.md](docs/INSTALLATION.md) — local & Docker setup, env vars
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — system diagram, ER diagram, layering rationale
- [docs/API.md](docs/API.md) — full REST endpoint reference
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Render/Vercel deployment + OAuth/Cloudinary setup
- [CONTRIBUTING.md](CONTRIBUTING.md) — dev workflow and code style

## Folder structure

```
InterviewAce-AI/
├── frontend/                # React 19 + TS + Tailwind SPA
│   └── src/
│       ├── pages/            # One file per route
│       ├── components/       # Shared UI (cards, badges, score rings)
│       ├── layouts/          # Sidebar/topbar app shell
│       ├── context/          # Auth context
│       └── lib/               # Axios client with token refresh
├── backend/                  # FastAPI service
│   └── app/
│       ├── core/               # config, database, security, deps
│       ├── models/             # SQLAlchemy ORM models
│       ├── schemas/            # Pydantic request/response contracts
│       ├── services/           # Resume ATS, AI interview, code execution
│       └── routers/             # auth, dashboard, resume, coding, interview,
│                                # companies, aptitude, leaderboard, admin
├── backend/tests/            # pytest suite
├── docker/                   # (Dockerfiles live in frontend/ and backend/)
├── docs/                      # Architecture, API, installation, deployment
├── .github/workflows/ci.yml  # CI: pytest + frontend build
├── docker-compose.yml
└── LICENSE
```

## Screenshots

See [`screenshots/`](screenshots/) — add your own captures of the running
app there (`dashboard.png`, `coding-practice.png`, `hr-interview.png`,
`resume-ats.png`) to complete the gallery for recruiters browsing the repo.

## License

MIT — see [LICENSE](LICENSE).
