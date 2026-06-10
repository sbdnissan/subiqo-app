# Subiqo Production Deployment Checklist

## Architecture

```
Frontend (React + Vite)  →  Vercel (Static Site)
Backend  (FastAPI)       →  Render  (Web Service)
Database + Auth          →  Supabase (Managed PostgreSQL)
```

---

## Pre-Deployment

- [ ] Test frontend builds successfully: `cd frontend && npm run build`
- [ ] Test backend starts locally: `cd backend && uvicorn main:app --reload`
- [ ] Verify all API endpoints work locally via http://127.0.0.1:8000/docs
- [ ] Confirm `.env` files are NOT committed (check `.gitignore`)
- [ ] Initialize git repository: `git init && git add . && git commit -m "Initial commit"`
- [ ] Push to GitHub

---

## Backend Deployment (Render)

### Create Web Service

1. Go to [render.com](https://render.com) → New → Web Service
2. Connect your GitHub repository
3. Configure:
   - **Root Directory:** `backend`
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path:** `/health`

### Environment Variables (Render Dashboard)

Set these in Render → Environment:

| Variable | Value | Source |
|----------|-------|--------|
| `DATABASE_URL` | `postgresql://postgres.PROJECT_REF:PASSWORD@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres` | Supabase Dashboard → Settings → Database |
| `SUPABASE_URL` | `https://YOUR_PROJECT_REF.supabase.co` | Supabase Dashboard → Settings → API |
| `SUPABASE_ANON_KEY` | `eyJ...` | Supabase Dashboard → Settings → API → anon public |
| `ALLOWED_ORIGINS` | `https://your-vercel-app.vercel.app` | Set after Vercel deployment |

### Verify Backend

- [ ] Service deploys without errors
- [ ] Health check passes: `https://your-service.onrender.com/health`
- [ ] API docs accessible: `https://your-service.onrender.com/docs`

---

## Frontend Deployment (Vercel)

### Create Project

1. Go to [vercel.com](https://vercel.com) → Add New → Project
2. Import your GitHub repository
3. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

### Environment Variables (Vercel Dashboard)

Set these in Vercel → Settings → Environment Variables:

| Variable | Value | Environment |
|----------|-------|-------------|
| `VITE_API_URL` | `https://your-backend.onrender.com` | Production |

### Verify Frontend

- [ ] Project deploys without errors
- [ ] Landing page loads at Vercel URL
- [ ] SPA routing works (refresh on /login does not 404)

---

## Post-Deployment Verification

### Cross-Origin (CORS)

- [ ] Update Render `ALLOWED_ORIGINS` to include Vercel URL
- [ ] Redeploy backend after updating CORS

### End-to-End Flow

- [ ] Sign up a new user
- [ ] Log in with the new user
- [ ] Complete subscription assessment
- [ ] View result page

### API Health

- [ ] Backend health check returns `{"status":"healthy","database":"connected"}`
- [ ] No CORS errors in browser console
- [ ] Auth tokens persist across page navigation

---

## Environment Variable Reference

### Frontend (Vercel)

```
VITE_API_URL=https://your-backend.onrender.com
```

### Backend (Render)

```
DATABASE_URL=postgresql://postgres.PROJECT_REF:PASSWORD@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_ANON_KEY=eyJ...
ALLOWED_ORIGINS=https://your-vercel-app.vercel.app
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| CORS error in browser | Verify `ALLOWED_ORIGINS` on Render matches your Vercel URL exactly |
| 404 on page refresh (Vercel) | Verify `vercel.json` rewrites are configured |
| Backend fails to start on Render | Check environment variables are set, especially `DATABASE_URL` |
| Frontend cannot reach backend | Verify `VITE_API_URL` is set in Vercel environment variables |
| Database connection failed | Verify `DATABASE_URL` is correct and Supabase pooler is accessible |