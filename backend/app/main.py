import asyncio
import os
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import inspect, text, update
from sqlalchemy.orm import Session

from . import models  # noqa: F401 - registers every table on Base.metadata
from .config import get_settings
from .database import Base, engine
from .demo import ensure_demo_data
from .media import UPLOAD_ROOT
from .models import User
from .realtime import hub
from .routers import auth, books, clubs, community, notifications, personal, ws


def _add_email_column() -> None:
    """Keep email available only for one-time migration of older accounts."""
    if "email" in {col["name"] for col in inspect(engine).get_columns("users")}:
        return
    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE users ADD COLUMN email VARCHAR(255)"))
        conn.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS ix_users_email ON users (email)"))


def _add_avatar_columns() -> None:
    columns = {col["name"] for col in inspect(engine).get_columns("users")}
    if {"avatar_data", "avatar_content_type"}.issubset(columns):
        return
    binary_type = "BLOB" if engine.dialect.name == "sqlite" else "BYTEA"
    with engine.begin() as conn:
        if "avatar_data" not in columns:
            conn.execute(text(f"ALTER TABLE users ADD COLUMN avatar_data {binary_type}"))
        if "avatar_content_type" not in columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN avatar_content_type VARCHAR(32)"))


def _clear_legacy_profile_data() -> None:
    with Session(engine) as db:
        db.execute(
            update(User).values(
                display_name=User.username,
                bio="",
                favorite_genres="",
                reading_goal=0,
                theme_preference="LIGHT",
                notify_meetings=True,
                notify_messages=True,
                notify_reactions=True,
                show_avatars=True,
            )
        )
        db.commit()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    settings = get_settings()
    is_vercel_deploy = os.getenv("VERCEL") == "1" and os.getenv("VERCEL_ENV") in ("production", "preview")
    if is_vercel_deploy and settings.database_url.startswith("sqlite"):
        raise RuntimeError("DATABASE_URL must use persistent storage on Vercel; SQLite is not durable there.")
    # create_all is for development and SQLite. Production Postgres should use Alembic migrations.
    Base.metadata.create_all(bind=engine)
    _add_email_column()
    _add_avatar_columns()
    _clear_legacy_profile_data()
    with Session(engine) as db:
        ensure_demo_data(db)
    hub.loop = asyncio.get_running_loop()
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title="The Book Club API", version="2.0.0", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    api = APIRouter(prefix="/api")
    for router in (
        auth.router,
        books.router,
        books.review_router,
        personal.router,
        clubs.router,
        community.router,
        notifications.router,
    ):
        api.include_router(router)
    app.include_router(api)
    app.include_router(ws.router)
    app.mount("/uploads", StaticFiles(directory=UPLOAD_ROOT), name="uploads")

    @app.get("/api/health", tags=["meta"])
    def health() -> dict:
        return {"status": "ok"}

    return app


app = create_app()
