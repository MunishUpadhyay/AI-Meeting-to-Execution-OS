from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator


class MeetingCreate(BaseModel):
    title: str = Field(..., min_length=1, description="Meeting title must not be empty")
    transcript: str | None = None
    summary: str | None = None


class MeetingUpdate(BaseModel):
    title: str | None = Field(None, min_length=1)
    transcript: str | None = None
    summary: str | None = None


class MeetingResponse(BaseModel):
    id: int
    project_id: int
    title: str
    transcript: str | None = None
    summary: str | None = None
    blockers: list[str] = Field(default_factory=list)
    risks: list[str] = Field(default_factory=list)
    created_at: datetime

    @field_validator("blockers", "risks", mode="before")
    @classmethod
    def coerce_none_list(cls, v: list[str] | None) -> list[str]:
        return v if v is not None else []

    model_config = ConfigDict(from_attributes=True)

