# AI Professional Education Platform — Web

Next.js 15 frontend for the AI Professional Education Platform.

## Run locally

```bash
cd /Users/amine/SEF/apps/web
npm install
cp .env.local.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Main routes

- `/` Landing page
- `/programs` Curriculum modules
- `/questionnaire` Smart onboarding + recommendation flow
- `/advisor` AI advisor chat UI
- `/admin/login` Admin login
- `/admin` Admin dashboard

## Environment

`NEXT_PUBLIC_API_BASE_URL` should point to your API, e.g.:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

## Deploy

Deploy on Vercel from `apps/web`. A `vercel.json` config is included.
