# Contributing to InterviewAce AI

Thanks for considering a contribution! This is a portfolio-grade reference
project, and PRs that improve code quality, add real language runners, or
flesh out the admin/analytics tooling are especially welcome.

## Development setup

See [`docs/INSTALLATION.md`](docs/INSTALLATION.md) for full local setup.

## Workflow

1. Fork the repo and create a branch: `git checkout -b feature/my-feature`
2. Make your changes, with tests where applicable (`backend/tests/`).
3. Run the checks locally:
   ```bash
   cd backend && python -m pytest tests/ -q
   cd frontend && npx tsc -b && npm run build
   ```
4. Commit using clear, descriptive messages.
5. Open a pull request describing the change and why it's needed.

## Code style

- **Backend**: type hints everywhere, Pydantic for I/O boundaries, keep
  routers thin — business logic belongs in `app/services/`.
- **Frontend**: functional components + hooks, Tailwind utility classes over
  custom CSS, keep API calls inside pages/hooks rather than components.

## Reporting issues

Open a GitHub issue with steps to reproduce, expected behavior, and actual
behavior. Screenshots help a lot for UI bugs.
