
# SkillBridge

A MERN app that checks your skills against a career, explains the result in plain language,
builds an ordered roadmap, and lets you chat with an AI career coach.
UI style: Soft UI Evolution (WCAG AA contrast, visible focus rings, reduced-motion support).

## Run it locally

You need Node.js 18+ and MongoDB (local, or a free MongoDB Atlas connection string).

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env      # set JWT_SECRET (any long random text) and MONGO_URI
npm run dev               # http://localhost:5000  (careers are seeded automatically)

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev               # http://localhost:5173
```

### AI coach
The chat works out of the box with a simple offline coach. For full AI answers, put
`ANTHROPIC_API_KEY=...` in `backend/.env` and restart. The key stays on the server.

## User flow
1. Landing page explains the product. Log in / Sign up opens only when the user clicks.
2. Dashboard: three "what to do" steps, a career search bar, and saved skill checks.
3. Click a career: read about it, then fill in the skill check (education, study hours, interests, 0-5 ratings).
4. Result page: eligibility verdict, a conversational explanation, skill-vs-requirement bars, roadmap with tickable milestones, projects.
5. Coach chat (bottom right) knows your latest results.

## How the recommendation works (be ready to explain this)
- gap = max(0, required - current) for each skill
- readiness = sum(min(current, required)) / sum(required) x 100
- verdict: 70%+ strong fit, 40-69% good fit, below 40 reachable with a plan
- roadmap: gap skills ordered so prerequisites come first, then core skills, then bigger gaps
- time estimate: 8 study hours per level of gap, divided by your weekly hours

## Structure
backend/  server.js, models/, routes/, middleware/auth.js (JWT), services/analyzer.js, seed/careers.js
frontend/ src/pages, src/components, src/context/AuthContext.jsx, src/index.css

## API
POST /api/auth/register, /login, GET /api/auth/me
GET  /api/careers?q=, /api/careers/:slug
POST /api/assessments, GET /api/assessments, GET /api/assessments/:id, PUT /api/assessments/:id/milestone
POST /api/chat

## Deploy
Backend on Render (set MONGO_URI, JWT_SECRET, CLIENT_URL, optional ANTHROPIC_API_KEY).
Frontend on Vercel with VITE_API_URL set to the Render URL.
