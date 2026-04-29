from __future__ import annotations

from datetime import datetime
from typing import Any, Literal
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


TechnicalLevel = Literal["Beginner", "Intermediate", "Advanced"]


class QuestionnaireIn(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=200)
    email: EmailStr
    phone: Optional[str] = None
    country: Optional[str] = None
    education_level: Optional[str] = None
    current_field: Optional[str] = None
    years_experience: Optional[str] = None

    used_chatgpt: bool
    knows_python: bool
    built_ai_projects: bool
    technical_level: TechnicalLevel
    goals: list[str] = Field(default_factory=list)
    user_type: str


class RecommendationOut(BaseModel):
    user_id: int
    recommended_module_ids: list[str]
    module_scores: dict[str, float]
    skill_gaps: list[str]
    roadmap: list[dict[str, Any]]


class ChatIn(BaseModel):
    user_id: Optional[int] = None
    message: str = Field(..., min_length=1, max_length=4000)


class ChatOut(BaseModel):
    response: str
    sources: list[dict[str, Any]] = Field(default_factory=list)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class AdminStatsOut(BaseModel):
    users: int
    conversations: int
    recommendations: int
    generated_at: datetime

