# Docker

Service-specific Dockerfiles live next to their code for simpler build
contexts:

- `backend/Dockerfile` — FastAPI service
- `frontend/Dockerfile` — Vite build served via Nginx (`frontend/nginx.conf`)

Orchestration (Postgres, Redis, backend, frontend) is defined in the root
[`docker-compose.yml`](../docker-compose.yml). Run `docker compose up --build`
from the repo root to start everything.
