# Architecture

## System overview

```
                     ┌─────────────────────┐
                     │   React 19 + TS      │
                     │  (Vite, Tailwind,    │
                     │   ShadCN-style UI)   │
                     └──────────┬───────────┘
                                │ REST (JSON) over HTTPS
                                ▼
                     ┌─────────────────────┐
                     │   Nginx (prod)       │
                     │  static + reverse    │
                     │  proxy to /api       │
                     └──────────┬───────────┘
                                ▼
                     ┌─────────────────────┐
        ┌───────────▶│   FastAPI backend    │◀───────────┐
        │            │  routers → services  │            │
        │            │  → models (SQLAlchemy)│            │
        │            └──────────┬───────────┘            │
        │                       │                          │
┌───────┴───────┐     ┌─────────▼─────────┐      ┌─────────┴────────┐
│  OpenAI API   │     │   PostgreSQL 16    │      │      Redis       │
│ (interview AI,│     │  (users, resumes,  │      │  (rate limiting, │
│  optional)    │     │   problems, scores)│      │   session cache) │
└───────────────┘     └────────────────────┘      └──────────────────┘
```

## Backend layering

```
app/
├── main.py            # FastAPI app, middleware, router registration
├── core/
│   ├── config.py       # Settings (env-driven)
│   ├── database.py     # SQLAlchemy engine/session
│   ├── security.py     # Password hashing + JWT
│   └── deps.py          # get_current_user / get_current_admin
├── models/models.py    # SQLAlchemy ORM models (the "tables")
├── schemas/schemas.py  # Pydantic request/response contracts
├── services/           # Business logic (resume scoring, AI, code execution)
└── routers/             # Thin HTTP layer — one file per feature area
```

This mirrors a classic **Controller → Service → Repository** split:
routers are controllers, `services/` holds business logic, and SQLAlchemy
models + the `Session` object act as the repository layer.

## Entity-relationship diagram

```mermaid
erDiagram
    USERS ||--o{ RESUMES : uploads
    USERS ||--o{ SUBMISSIONS : submits
    USERS ||--o{ INTERVIEW_SESSIONS : attempts
    USERS ||--o{ APTITUDE_ATTEMPTS : attempts
    USERS ||--|| USER_SCORES : has
    USERS ||--o{ USER_ACHIEVEMENTS : unlocks
    CODING_PROBLEMS ||--o{ TEST_CASES : has
    CODING_PROBLEMS ||--o{ SUBMISSIONS : receives
    APTITUDE_QUESTIONS ||--o{ APTITUDE_ATTEMPTS : answered_in
    ACHIEVEMENTS ||--o{ USER_ACHIEVEMENTS : unlocked_as

    USERS {
        string id PK
        string full_name
        string email
        string hashed_password
        bool is_admin
        int current_streak
    }
    RESUMES {
        string id PK
        string user_id FK
        float ats_score
        text detected_skills
    }
    CODING_PROBLEMS {
        string id PK
        string title
        string difficulty
        string topic
    }
    TEST_CASES {
        string id PK
        string problem_id FK
        text input_data
        text expected_output
    }
    SUBMISSIONS {
        string id PK
        string user_id FK
        string problem_id FK
        string status
    }
    COMPANY_QUESTIONS {
        string id PK
        string company
        text question
    }
    INTERVIEW_SESSIONS {
        string id PK
        string user_id FK
        string mode
        float communication_score
    }
    APTITUDE_QUESTIONS {
        string id PK
        string category
        text question
    }
    APTITUDE_ATTEMPTS {
        string id PK
        string user_id FK
        string question_id FK
    }
    USER_SCORES {
        string id PK
        string user_id FK
        int total_points
    }
    ACHIEVEMENTS {
        string id PK
        string code
        string title
    }
    USER_ACHIEVEMENTS {
        string id PK
        string user_id FK
        string achievement_id FK
    }
```

## Why these tradeoffs

- **SQLite by default, Postgres via `DATABASE_URL`** — the whole app runs
  with zero external services for local dev/demo, and upgrades to Postgres
  in Docker/production without any code changes.
- **OpenAI is optional** — `ai_service.py` and `resume_service.py` both have
  deterministic offline fallbacks, so the HR Interview and Resume ATS
  modules are fully functional even with no API key configured.
- **Code execution is a subprocess sandbox, not a container-per-run** —
  adequate for a portfolio project; swap `code_execution_service.py` for a
  gVisor/Firecracker-backed runner before accepting untrusted code at scale.
