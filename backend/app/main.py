from fastapi import FastAPI
from sqlalchemy import text
from app.core.config import settings
from app.database import Base, engine
import app.models  # Register SQLAlchemy models
from app.api.routes import (
    health_router,
    projects_router,
    meetings_router,
    tasks_router,
    decisions_router,
    analysis_router,
    risks_router,
)

from fastapi.middleware.cors import CORSMiddleware


def _ensure_sqlite_columns() -> None:
    """Safely add additive columns to existing SQLite tables without losing MVP data."""
    if not settings.DATABASE_URL.startswith("sqlite"):
        return
    with engine.begin() as conn:
        cols = {row[1] for row in conn.execute(text("PRAGMA table_info(meetings)")).fetchall()}
        if "blockers" not in cols:
            conn.execute(text("ALTER TABLE meetings ADD COLUMN blockers JSON DEFAULT '[]'"))
        if "risks" not in cols:
            conn.execute(text("ALTER TABLE meetings ADD COLUMN risks JSON DEFAULT '[]'"))


# Automatically create database tables for MVP
Base.metadata.create_all(bind=engine)
_ensure_sqlite_columns()

app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for AI Meeting-to-Execution OS",
    version="0.2.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS configuration for Vite frontend
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(health_router)
app.include_router(projects_router)
app.include_router(meetings_router)
app.include_router(tasks_router)
app.include_router(decisions_router)
app.include_router(analysis_router)
app.include_router(risks_router)

