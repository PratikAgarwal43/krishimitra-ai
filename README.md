# KrishiMitra AI — Full-Stack Smart Farming Platform

Mobile-first, bilingual (English / हिंदी) smart agriculture assistant built with **React + Vite + Tailwind** (Vercel) and **Python FastAPI + PostgreSQL/SQLAlchemy** (Render).

## Architecture

- `frontend/` — React, Vite, TypeScript, Tailwind CSS, Recharts, Lucide icons
- `backend/` — FastAPI, SQLAlchemy (Supabase/PostgreSQL), JWT Auth, Open-Meteo Weather & Spraying Window, AGMARKNET Mandi + Keyless Fallback, Pillow Quality Gate + Gemini Vision Disease Detector, Explainable Rule Engine, Context-Grounded Gemini Chatbot

## Environment Variables

### Backend (`backend/.env` / Render)
- `GEMINI_API_KEY` — Google Gemini or Vertex AI Express key
- `DATABASE_URL` — PostgreSQL connection string (Supabase Session Pooler URI recommended for Render)
- `JWT_SECRET` — Strong random secret for JWT signing
- `DATA_GOV_API_KEY` *(optional)* — OGD India AGMARKNET API key (uses keyless APMC benchmark/cache fallback if omitted)

### Frontend (`frontend/.env` / Vercel)
- `VITE_API_URL` — Base URL of your deployed Render FastAPI backend (e.g. `https://krishimitra-api.onrender.com`)

## Deployment

### Render (Backend)
- **Root Directory:** `backend`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

### Vercel (Frontend)
- **Root Directory:** `frontend`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Env Var:** `VITE_API_URL=https://your-render-backend.onrender.com`
