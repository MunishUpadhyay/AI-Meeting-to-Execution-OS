"""
Reset and seed backend/meeting_execution.db with clean demo data for the capstone review.
Usage (from repo root):
    .\backend\.venv\Scripts\python.exe scripts\seed_demo.py
"""
import os
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = ROOT_DIR / "backend"
os.chdir(BACKEND_DIR)
sys.path.insert(0, str(BACKEND_DIR))

from app.database import Base, engine, SessionLocal  # noqa: E402
from app.main import _ensure_sqlite_columns  # noqa: E402
from app.models import Project, Meeting, Task, Decision  # noqa: E402


def reset_and_seed() -> None:
    Base.metadata.create_all(bind=engine)
    _ensure_sqlite_columns()

    db = SessionLocal()
    try:
        # Clean existing test/dev records
        db.query(Decision).delete()
        db.query(Task).delete()
        db.query(Meeting).delete()
        db.query(Project).delete()
        db.commit()

        # Seed 1 realistic reference workspace so the Dashboard & Risk Engine look sharp immediately
        project = Project(
            name="Customer Portal v2 Release",
            description="Unified billing portal, SSO login rollout, and API telemetry before year-end launch.",
        )
        db.add(project)
        db.commit()
        db.refresh(project)

        meeting = Meeting(
            project_id=project.id,
            title="Release Readiness Sync",
            transcript=(
                "The engineering team reviewed the Customer Portal v2 release schedule. "
                "We decided to enforce JWT short-lived tokens for all portal endpoints and roll out telemetry logging. "
                "Ananya must finalize the database migration scripts by December 15. "
                "Karthik will integrate the SSO login gateway before December 21, and this task depends on Finalize database migration scripts. "
                "Meera is setting up staging load tests by December 22. "
                "Currently, security audit sign-off is blocked pending vendor compliance review."
            ),
            summary=(
                "Reviewed Customer Portal v2 release readiness, finalized JWT token security architecture, "
                "assigned migration, SSO integration, and load-testing deliverables, and flagged a vendor compliance blocker."
            ),
            blockers=["Vendor security compliance review is pending for SSO audit sign-off."],
            risks=["Database migration deadline has passed while downstream SSO integration depends on it."],
        )
        db.add(meeting)
        db.commit()
        db.refresh(meeting)

        decisions = [
            Decision(meeting_id=meeting.id, content="Enforce short-lived JWT tokens across all portal API endpoints."),
            Decision(meeting_id=meeting.id, content="Enable structured API telemetry logging prior to production rollout."),
        ]
        db.add_all(decisions)

        tasks = [
            Task(
                project_id=project.id,
                meeting_id=meeting.id,
                title="Finalize database migration scripts",
                owner="Ananya",
                deadline="2026-12-15",
                status="IN_PROGRESS",
                priority="HIGH",
                dependency=None,
            ),
            Task(
                project_id=project.id,
                meeting_id=meeting.id,
                title="Integrate SSO login gateway",
                owner="Karthik",
                deadline="2026-12-21",
                status="TODO",
                priority="HIGH",
                dependency="Finalize database migration scripts",
            ),
            Task(
                project_id=project.id,
                meeting_id=meeting.id,
                title="Security audit compliance sign-off",
                owner="DevSecOps",
                deadline="2026-12-22",
                status="BLOCKED",
                priority="HIGH",
                dependency=None,
            ),
            Task(
                project_id=project.id,
                meeting_id=meeting.id,
                title="Set up staging load tests",
                owner="Meera",
                deadline="2026-12-22",
                status="DONE",
                priority="MEDIUM",
                dependency=None,
            ),
        ]
        db.add_all(tasks)
        db.commit()

        print(
            f"Seeded clean demo DB at {BACKEND_DIR / 'meeting_execution.db'}: "
            f"1 project, 1 meeting, {len(decisions)} decisions, {len(tasks)} tasks."
        )
    finally:
        db.close()


if __name__ == "__main__":
    reset_and_seed()
