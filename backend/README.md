# Book Club API (FastAPI)

Optional FastAPI backend for development and connected deployments. The frontend defaults to browser-local storage; set `VITE_USE_BACKEND=true` to connect it to this API.

Regular accounts use a username and password. The `Continue as guest` action signs into one shared, seeded demo account so judges can explore books across multiple genres, clubs, member profiles, reviews, discussions, events, nominations, and illustrated profile/cover images. Demo changes are shared with other visitors; do not enter real personal information in demo mode.

Older email-based accounts can be moved once from the sign-in screen by entering the old email and password and choosing a username. The migration clears the stored email and legacy profile fields; the password hash and linked reading/club content are retained. Profile fields are limited to username and profile picture, and account deletion removes the user's linked records.

## Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

Set `JWT_SECRET` in `.env` before running anywhere but local development:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

## Database

- **Development (default):** SQLite at `sqlite:///./bookclub.db`.
- **PostgreSQL:** set `DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/bookclub`. The `psycopg[binary]` driver is already in `requirements.txt`.
- **Vercel production/preview:** configure a persistent PostgreSQL `DATABASE_URL` and a long random `JWT_SECRET`. Startup fails clearly when either requirement is missing, rather than issuing tokens that fail across function instances or writing to ephemeral SQLite.

Tables are created at startup with `Base.metadata.create_all`. Startup also clears deprecated profile fields and seeds versioned demo fixtures when absent. Those fixtures and their local image assets are regular source files, so they are included when the application is committed and deployed. Existing email values remain only for the one-time account migration and are cleared as accounts migrate. Alembic is not set up yet; PostgreSQL structural changes need a manual migration until it is added.

The local `bookclub.db` file is not synchronized by Git and should not be committed as a way to publish content. Local-only records will not automatically appear on Vercel. For a shared staging/demo database, set the same private `DATABASE_URL` in the local backend environment and Vercel Preview; use a separate database from production and never commit its credentials. The synthetic versioned fixtures are the recommended way to publish sample content.

## Run

```powershell
uvicorn app.main:app --reload --port 8000
```

Run **one worker only** (do not pass `--workers`). WebSocket fan-out uses an in-process hub (`app/realtime.py`). Multiple workers would split the connections, so scaling out needs a shared broker such as Redis first.

For local development with the frontend connected, set `VITE_USE_BACKEND=true` in `frontend/.env.local`. The Vite dev server proxies `/api` and `/ws` to `http://localhost:8000`; the backend must be running separately. The browser-only preview remains the default. For a deployed frontend, configure `VITE_API_ORIGIN` to the backend origin and allow the deployed frontend in `CORS_ORIGINS`.

## Tests

```powershell
pytest -q
```

Tests use a temporary SQLite database. They set their own `DATABASE_URL`, `UPLOAD_DIR`, and `JWT_SECRET` in `tests/conftest.py`.

## Configuration

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | SQLAlchemy URL (SQLite for dev, PostgreSQL for production) |
| `JWT_SECRET` | Signing key for access tokens. Required in production |
| `CORS_ORIGINS` | JSON list of allowed origins |
| `UPLOAD_DIR` | Where book covers and avatars are stored |

## Conventions

- JSON keys are camelCase. Models use snake_case internally, and `CamelModel` converts them.
- Privacy values are lowercase: `public` or `private`.
- Private clubs are listed by name for everyone. Their details, invite codes, and member-only data stay hidden from non-members: the invite code is returned only to owners and admins, joining without an invite code creates a pending request for admins to approve, and boards, messages, and events require membership.
- Errors use FastAPI's `detail` field.
