# AI Professional Education Platform

Enterprise-style AI education platform with:

- Next.js frontend (`apps/web`)
- FastAPI backend (`apps/api`)
- PostgreSQL + SQLAlchemy models
- Recommendation engine
- RAG-ready advisor architecture (LangChain + ChromaDB + OpenAI)
- Admin dashboard scaffold

## Monorepo Structure

- `apps/web`: Next.js 15 App Router UI
- `apps/api`: FastAPI app + models + services
- `infra/docker-compose.yml`: local PostgreSQL
- `.env.example`: shared env reference

## Quick Start

### 1) Frontend

```bash
cd /Users/amine/SEF/apps/web
npm install
cp .env.local.example .env.local
npm run dev
```

Frontend runs at [http://localhost:3000](http://localhost:3000)

### 2) Backend

```bash
cd /Users/amine/SEF/apps/api
cp .env.example .env
python3 -m venv .venv
. .venv/bin/activate
pip install -U pip
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Backend runs at [http://localhost:8000](http://localhost:8000)

### 3) Optional PostgreSQL (Docker)

```bash
cd /Users/amine/SEF/infra
docker compose up -d
```

If Docker is not running, recommendation/chat endpoints still work in fallback mode without DB persistence.

## Implemented Pages

- `/` Landing page
- `/programs` Modules showcase
- `/questionnaire` Smart onboarding + recommendations API integration
- `/advisor` AI advisor chat UI + backend integration
- `/admin` Admin stats dashboard

## API Endpoints

- `GET /health`
- `POST /auth/admin/login`
- `POST /admin/bootstrap`
- `POST /recommendations`
- `POST /chat`
- `GET /admin/stats`
- `GET /admin/users`
- `GET /admin/conversations`
- `GET /admin/export/recommendations.csv`
- `GET /admin/export/conversations.csv`

## Notes

- For real AI answers, set `OPENAI_API_KEY` in `apps/api/.env`
- You can use free local Ollama instead of OpenAI:
  - set `AI_PROVIDER=ollama` in `apps/api/.env`
  - keep `OLLAMA_BASE_URL=http://127.0.0.1:11434`
  - set `OLLAMA_CHAT_MODEL=llama3.2:3b`
  - run:
    - `ollama serve` (if not already running)
    - `ollama pull llama3.2:3b`
- For persistent users/recommendations/chat history, run PostgreSQL
- Admin protection uses JWT bearer token:
  - set `ADMIN_EMAILS` and `ADMIN_PASSWORD` in `apps/api/.env`
  - login at `/admin/login`

## Database Bootstrap

After backend starts, run bootstrap once (with admin token) to create tables and seed modules:

1. Login:

```bash
curl -s -X POST http://localhost:8000/auth/admin/login \
  -H "content-type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

2. Use returned token:

```bash
curl -s -X POST http://localhost:8000/admin/bootstrap \
  -H "Authorization: Bearer <TOKEN>"
```

## Deployment

- Frontend (Vercel): deploy `apps/web` (config in `apps/web/vercel.json`)
- Backend (Render/Railway): deploy `apps/api` (Dockerfile included; Render blueprint in `apps/api/render.yaml`)
- Set production env vars: `DATABASE_URL`, `SECRET_KEY`, `ADMIN_EMAILS`, `ADMIN_PASSWORD`, `OPENAI_API_KEY`, and frontend `NEXT_PUBLIC_API_BASE_URL`

