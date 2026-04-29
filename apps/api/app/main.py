from __future__ import annotations

from datetime import datetime, timezone

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from starlette.requests import Request
from starlette.responses import JSONResponse

from app.core.config import settings
from app.core.security import create_access_token, decode_token
from app.db.base import Base
from app.db.session import engine
from app.db.session import get_db
from app.models import Conversation, Module, Recommendation, User
from app.schemas import (
    AdminStatsOut,
    ChatIn,
    ChatOut,
    LoginIn,
    QuestionnaireIn,
    RecommendationOut,
    TokenOut,
)
from app.services.recommendation import recommend
from app.services.rag import answer
from app.seed_modules import seed_modules

limiter = Limiter(key_func=get_remote_address, default_limits=["60/minute"])
bearer_scheme = HTTPBearer(auto_error=False)

app = FastAPI(title=settings.API_TITLE)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, lambda r, e: JSONResponse(status_code=429, content={"detail": "Rate limit exceeded"}))

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"ok": True, "env": settings.ENV}


def _admin_allowlist() -> set[str]:
    return {e.strip().lower() for e in settings.ADMIN_EMAILS.split(",") if e.strip()}


def require_admin(
    creds: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> str:
    if not creds:
        raise HTTPException(status_code=401, detail="Missing authorization token.")
    try:
        payload = decode_token(creds.credentials)
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token.")
    sub = str(payload.get("sub", "")).lower()
    if not sub:
        raise HTTPException(status_code=401, detail="Invalid token subject.")
    allowlist = _admin_allowlist()
    if allowlist and sub not in allowlist:
        raise HTTPException(status_code=403, detail="Admin access denied.")
    return sub


@app.post("/auth/admin/login", response_model=TokenOut)
@limiter.limit("20/minute")
def admin_login(payload: LoginIn, request: Request):
    email = payload.email.lower()
    allowlist = _admin_allowlist()
    if allowlist and email not in allowlist:
        raise HTTPException(status_code=401, detail="Invalid credentials.")
    if payload.password != settings.ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Invalid credentials.")
    token = create_access_token(email)
    return TokenOut(access_token=token)


@app.post("/admin/bootstrap")
def admin_bootstrap(admin_email: str = Depends(require_admin), db=Depends(get_db)):
    """
    Creates missing tables and seeds baseline module metadata.
    Safe to run multiple times.
    """
    try:
        Base.metadata.create_all(bind=engine)
        created = seed_modules(db)
        total_modules = db.query(Module).count()
        return {
            "ok": True,
            "seeded_new_modules": created,
            "total_modules": total_modules,
        }
    except Exception:
        return {
            "ok": False,
            "seeded_new_modules": 0,
            "total_modules": 0,
            "detail": "Database unavailable. Start PostgreSQL and retry bootstrap.",
        }


@app.post("/recommendations", response_model=RecommendationOut)
@limiter.limit("20/minute")
def create_recommendation(payload: QuestionnaireIn, request: Request, db=Depends(get_db)):
    # If DB is unavailable (e.g., local dev without Docker), return a computed recommendation
    # without persistence so the UI remains usable.
    rec = recommend(payload)
    try:
        user = db.query(User).filter(User.email == payload.email).one_or_none()
        if not user:
            user = User(
                full_name=payload.full_name,
                email=payload.email,
                phone=payload.phone,
                country=payload.country,
                experience=payload.years_experience,
                goals={"goals": payload.goals, "user_type": payload.user_type},
                technical_level=payload.technical_level,
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        else:
            user.full_name = payload.full_name
            user.phone = payload.phone
            user.country = payload.country
            user.experience = payload.years_experience
            user.goals = {"goals": payload.goals, "user_type": payload.user_type}
            user.technical_level = payload.technical_level
            db.commit()

        rec_row = Recommendation(
            user_id=user.id,
            recommended_modules={"ids": rec.recommended_module_ids},
            scores=rec.module_scores,
        )
        db.add(rec_row)
        db.commit()

        user_id = user.id
    except Exception:
        user_id = 0

    return RecommendationOut(
        user_id=user_id,
        recommended_module_ids=rec.recommended_module_ids,
        module_scores=rec.module_scores,
        skill_gaps=rec.skill_gaps,
        roadmap=rec.roadmap,
    )


@app.post("/chat", response_model=ChatOut)
@limiter.limit("30/minute")
def chat(payload: ChatIn, request: Request, db=Depends(get_db)):
    try:
        resp, sources = answer(payload.message)
    except Exception as exc:
        resp = (
            "AI provider is not reachable right now. If using Ollama, ensure it is running "
            "and model is pulled (e.g. `ollama run llama3.2:3b`)."
        )
        sources = [{"metadata": {"error": "provider_unavailable"}, "excerpt": str(exc)[:240]}]

    try:
        db.add(
            Conversation(
                user_id=payload.user_id,
                message=payload.message,
                response=resp,
            )
        )
        db.commit()
    except Exception:
        pass

    return ChatOut(response=resp, sources=sources)


@app.get("/admin/stats", response_model=AdminStatsOut)
def admin_stats(admin_email: str = Depends(require_admin), db=Depends(get_db)):
    # Auth to be added next (JWT + allowlist). If DB is unavailable, return zeroed stats.
    try:
        users = db.query(User).count()
        conversations = db.query(Conversation).count()
        recommendations = db.query(Recommendation).count()
    except Exception:
        users = 0
        conversations = 0
        recommendations = 0

    return AdminStatsOut(
        users=users,
        conversations=conversations,
        recommendations=recommendations,
        generated_at=datetime.now(timezone.utc),
    )


@app.get("/admin/users")
def admin_users(admin_email: str = Depends(require_admin), db=Depends(get_db)):
    try:
        rows = db.query(User).order_by(User.created_at.desc()).limit(200).all()
        return [
            {
                "id": u.id,
                "full_name": u.full_name,
                "email": u.email,
                "country": u.country,
                "experience": u.experience,
                "technical_level": u.technical_level,
                "created_at": u.created_at.isoformat() if u.created_at else None,
            }
            for u in rows
        ]
    except Exception:
        return []


@app.get("/admin/conversations")
def admin_conversations(admin_email: str = Depends(require_admin), db=Depends(get_db)):
    try:
        rows = (
            db.query(Conversation)
            .order_by(Conversation.timestamp.desc())
            .limit(200)
            .all()
        )
        return [
            {
                "id": c.id,
                "user_id": c.user_id,
                "message": c.message,
                "response": c.response,
                "timestamp": c.timestamp.isoformat() if c.timestamp else None,
            }
            for c in rows
        ]
    except Exception:
        return []


@app.get("/admin/export/recommendations.csv", response_class=PlainTextResponse)
def export_recommendations_csv(
    admin_email: str = Depends(require_admin), db=Depends(get_db)
):
    lines = ["id,user_id,recommended_modules,created_at"]
    try:
        rows = db.query(Recommendation).order_by(Recommendation.created_at.desc()).all()
        for r in rows:
            mids = "|".join((r.recommended_modules or {}).get("ids", []))
            created = r.created_at.isoformat() if r.created_at else ""
            lines.append(f"{r.id},{r.user_id},\"{mids}\",{created}")
    except Exception:
        pass
    return "\n".join(lines)


@app.get("/admin/export/conversations.csv", response_class=PlainTextResponse)
def export_conversations_csv(
    admin_email: str = Depends(require_admin), db=Depends(get_db)
):
    lines = ["id,user_id,message,response,timestamp"]
    try:
        rows = db.query(Conversation).order_by(Conversation.timestamp.desc()).all()
        for c in rows:
            ts = c.timestamp.isoformat() if c.timestamp else ""
            msg = (c.message or "").replace('"', "'").replace("\n", " ")
            resp = (c.response or "").replace('"', "'").replace("\n", " ")
            lines.append(f'{c.id},{c.user_id},"{msg}","{resp}",{ts}')
    except Exception:
        pass
    return "\n".join(lines)

