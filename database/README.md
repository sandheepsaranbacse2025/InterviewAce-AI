# Database

InterviewAce AI uses SQLAlchemy models as the single source of truth for the
schema (`backend/app/models/models.py`) — tables are created automatically
via `Base.metadata.create_all()` on startup/seed, no manual SQL needed for
local dev.

For production schema migrations (rather than `create_all`), use Alembic:

```bash
cd backend
alembic init migrations
# configure migrations/env.py to import app.core.database.Base and
# app.models.models, then:
alembic revision --autogenerate -m "init"
alembic upgrade head
```

See [`docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) for the full ER diagram.
