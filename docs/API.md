# API Reference

Full interactive docs (Swagger UI) are always available at `/api/docs`
(ReDoc at `/api/redoc`) once the backend is running. This is a summary.

Base URL: `/api/v1`. All authenticated routes expect `Authorization: Bearer <access_token>`.

## Authentication (`/auth`)

| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Create an account, returns tokens |
| POST | `/auth/login` | Login, returns tokens, updates daily streak |
| POST | `/auth/google` | Google OAuth login (requires `GOOGLE_CLIENT_ID`) |
| POST | `/auth/refresh` | Exchange a refresh token for a new access token |
| POST | `/auth/forgot-password` | Request a password reset link |
| POST | `/auth/reset-password` | Complete a password reset |
| GET | `/auth/me` | Current authenticated user |

## Dashboard

| Method | Path | Description |
|---|---|---|
| GET | `/dashboard/stats` | Aggregated points, streak, rank, skill breakdown |

## Resume

| Method | Path | Description |
|---|---|---|
| POST | `/resume/upload` | Upload a PDF/TXT resume, returns ATS analysis |
| GET | `/resume` | List the current user's resume history |
| GET | `/resume/{id}` | Fetch one resume analysis |

## Coding Practice

| Method | Path | Description |
|---|---|---|
| GET | `/coding/problems` | List problems (filter by `difficulty`, `topic`, `company`) |
| GET | `/coding/problems/{slug}` | Problem detail incl. starter code |
| POST | `/coding/submit` | Submit code, graded against stored test cases |
| GET | `/coding/submissions` | Current user's submission history |

## HR Interview AI

| Method | Path | Description |
|---|---|---|
| POST | `/interview/start` | Begin a session (`mode`: hr/technical/behavioral) |
| POST | `/interview/message` | Send an answer, get the interviewer's next message |
| POST | `/interview/{session_id}/finish` | End session, get communication/confidence/technical scores |

## Company Questions

| Method | Path | Description |
|---|---|---|
| GET | `/companies` | List supported companies |
| GET | `/companies/{company}/questions` | Questions for a specific company |

## Aptitude

| Method | Path | Description |
|---|---|---|
| GET | `/aptitude/questions` | List questions (filter by `category`, `limit`) |
| POST | `/aptitude/answer` | Submit an answer, get correctness + explanation |

## Leaderboard

| Method | Path | Description |
|---|---|---|
| GET | `/leaderboard/global` | Global ranking by total points |

## Admin (requires `is_admin`)

| Method | Path | Description |
|---|---|---|
| GET | `/admin/stats` | Platform-wide counts |
| GET | `/admin/users` | List all users |
| PATCH | `/admin/users/{id}/toggle-active` | Enable/disable a user |
| DELETE | `/admin/users/{id}` | Remove a user |
| POST | `/admin/coding-problems` | Create a coding problem + test cases |
| POST | `/admin/company-questions` | Create a company question |

## Error format

All errors return `{"detail": "human readable message"}` with a standard
HTTP status code (400/401/403/404/409/422/500). Rate limiting returns 429.
