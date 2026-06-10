# Subiqo

**Subscription Affordability Assessment Platform**

Subiqo helps users evaluate whether a new subscription fits within their financial situation. It calculates available discretionary budget, determines the subscription's impact percentage, and provides a clear recommendation: **Recommended**, **Reconsider**, or **Not Recommended**.

Built as a full-stack application with a React frontend and FastAPI backend, connected to Supabase for authentication and PostgreSQL database storage.

---

## Features

- **User Authentication** — Sign up and log in via Supabase Auth (email + password)
- **Subscription Assessment** — Enter subscription details (name, category, cost, billing cycle)
- **Financial Analysis** — Input income, essential expenses, existing subscriptions, and savings goals
- **Affordability Calculation** — Server-side calculation using the formula:
  - `available_budget = income - essential_expenses - current_subscription_spend - savings_goal`
  - `impact_percentage = (monthly_cost / available_budget) × 100`
- **Smart Recommendations** — Three-tier decision logic:
  - **Recommended** — Impact < 10% of available budget
  - **Reconsider** — Impact between 10–25%
  - **Not Recommended** — Impact > 25% or no available budget
- **Assessment History** — View all past assessments (authenticated)
- **Row Level Security** — Users can only access their own assessment data
- **Responsive UI** — Mobile-first design with Tailwind CSS

---

## Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 19 | UI framework |
| TypeScript 6 | Type safety |
| Vite 8 | Build tool and dev server |
| Tailwind CSS 4 | Utility-first styling |
| React Router 7 | Client-side routing |

### Backend
| Technology | Purpose |
|------------|---------|
| FastAPI | Python web framework (Vercel Serverless Functions) |
| Uvicorn | ASGI server (local development) |
| psycopg2 | PostgreSQL driver |
| Pydantic | Request/response validation |
| python-dotenv | Environment variable management |

### Database & Auth
| Technology | Purpose |
|------------|---------|
| Supabase | Managed PostgreSQL + Auth |
| Row Level Security | Per-user data isolation |

---

## Architecture

```
┌─────────────────────────── Vercel ──────────────────────────┐
│                                                             │
│  ┌─────────────────┐         ┌─────────────────┐           │
│  │                 │  REST   │                 │           │
│  │     React       │ ──────▶ │    FastAPI       │           │
│  │    Frontend     │  API    │  (Serverless Fn) │           │
│  │  (Static Site)  │ ◀────── │                 │           │
│  └─────────────────┘         └────────┬────────┘           │
│                                       │                    │
└───────────────────────────────────────┼────────────────────┘
                                        │ SQL / REST
                                        ▼
                               ┌─────────────────┐
                               │    Supabase      │
                               │  PostgreSQL +    │
                               │  Auth (JWT)      │
                               └─────────────────┘
```

**Data Flow:**
1. User interacts with React frontend (Vite dev server locally or Vercel static hosting in production)
2. Frontend sends API requests with Bearer token to FastAPI backend (Vercel Serverless Functions)
3. Backend verifies auth tokens via Supabase Auth REST API
4. Backend executes SQL queries against Supabase PostgreSQL
5. Responses return calculated assessment results to the frontend

---

## Project Structure

```
subiqo-app/
├── api/                        # Vercel serverless functions
│   └── index.py                # FastAPI app entry point for Vercel
│
├── frontend/                   # React frontend
│   ├── index.html              # Vite entry HTML
│   ├── package.json            # Frontend dependencies
│   ├── vercel.json             # Frontend SPA rewrite config
│   ├── vite.config.ts          # Vite configuration
│   ├── tsconfig.json           # TypeScript configuration
│   ├── tailwind.config.js      # Tailwind CSS configuration
│   ├── .env.example            # Frontend environment variable template
│   │
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   │
│   └── src/                    # React source code
│       ├── main.tsx            # Application entry point
│       ├── App.tsx             # Centralized state + routing
│       ├── types.ts            # TypeScript interfaces
│       ├── components/
│       │   ├── layout/         # Navbar, Footer
│       │   └── ui/             # FormSection, IconButton, ThreeDButton
│       └── pages/
│           ├── LandingPage.tsx
│           ├── SignupPage.tsx
│           ├── LoginPage.tsx
│           ├── SubscriptionPage.tsx
│           ├── FinancialPage.tsx
│           ├── ReviewPage.tsx
│           └── ResultPage.tsx
│
├── backend/                    # FastAPI backend source
│   ├── main.py                 # Application entry point
│   ├── auth.py                 # Authentication router
│   ├── assessment.py           # Assessment router + calculation logic
│   ├── database.py             # Database connection + initialization
│   ├── models.py               # Pydantic models
│   ├── schemas.py              # Database schema helpers
│   ├── requirements.txt        # Python dependencies
│   ├── .env.example            # Backend environment variable template
│   └── sql/
│       ├── create_profiles_table.sql
│       ├── create_assessments_table.sql
│       ├── create_profile_trigger_function.sql
│       ├── create_profile_trigger.sql
│       └── create_rls_policies.sql
│
├── vercel.json                 # Vercel monorepo deployment config (frontend + API)
├── requirements.txt            # Root Python dependencies for Vercel serverless
├── DEPLOYMENT.md               # Deployment checklist
└── README.md
```

---

## Installation

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.10+
- **Supabase** account (free tier works)

### Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/subiqo-app.git
cd subiqo-app
```

---

## Environment Variables

### Frontend (`frontend/.env`)

Copy the example file:
```bash
cp frontend/.env.example frontend/.env
```

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://127.0.0.1:8000` |

### Backend (`backend/.env`)

Copy the example file:
```bash
cp backend/.env.example backend/.env
```

| Variable | Description | Source |
|----------|-------------|--------|
| `DATABASE_URL` | Supabase PostgreSQL connection string | Supabase Dashboard → Settings → Database |
| `SUPABASE_URL` | Supabase project URL | Supabase Dashboard → Settings → API |
| `SUPABASE_ANON_KEY` | Supabase anonymous key | Supabase Dashboard → Settings → API |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins (optional for local dev) | Set in production only |

---

## Running the Application

### Backend

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload
```

The backend runs at `http://127.0.0.1:8000`.
API documentation is available at `http://127.0.0.1:8000/docs`.

### Frontend

```bash
# In a new terminal, navigate to the frontend directory
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

---

## Database Setup

The database is initialized automatically on backend startup. The `init_db()` function in `database.py` executes the SQL scripts in order:

1. **Creates `profiles` table** — Linked to Supabase Auth users
2. **Creates `assessments` table** — Stores all assessment records
3. **Creates trigger function** — Auto-creates a profile on user signup
4. **Creates trigger** — Fires on `auth.users` INSERT
5. **Enables RLS** — Row Level Security policies on assessments

All scripts use `IF NOT EXISTS` / `CREATE OR REPLACE` for idempotency.

To manually verify the database setup:
```bash
cd backend
python check_tables.py
```

---

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/auth/signup` | Register a new user | No |
| `POST` | `/auth/login` | Sign in an existing user | No |

### Assessments

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/assessments` | Create a new assessment | Yes (Bearer token) |
| `GET` | `/assessments` | List all user assessments | Yes (Bearer token) |
| `GET` | `/assessments/{id}` | Get a specific assessment | Yes (Bearer token) |

### System

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/` | API welcome message | No |
| `GET` | `/health` | Health check (API + DB) | No |

### Example Request

```bash
# Sign up
curl -X POST http://127.0.0.1:8000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'

# Create assessment
curl -X POST http://127.0.0.1:8000/assessments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "subscription_name": "Netflix",
    "category": "entertainment",
    "cost": 22.99,
    "billing_cycle": "monthly",
    "income": 5000,
    "essential_expenses": 2500,
    "current_subscription_spend": 150,
    "savings_goal": 500
  }'
```

---

## Deployment

### Recommended Architecture

| Component | Platform | Purpose |
|-----------|----------|---------|
| Frontend | **Vercel** | Static site hosting (React + Vite) |
| Backend | **Vercel** | Serverless Functions (FastAPI + Python) |
| Database | **Supabase** | Managed PostgreSQL + Auth |

### Deploy to Vercel

The entire application (frontend + backend) is deployed as a single Vercel project. The root `vercel.json` configures both the static frontend build and the Python serverless API routes.

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com) → Add New → Project
3. Import your GitHub repository
4. Vercel auto-detects the monorepo configuration from the root `vercel.json`:
   - **Frontend** is built via `@vercel/static-build` (Vite)
   - **Backend API** runs as `@vercel/python` serverless functions (`api/index.py`)
5. Add environment variables in Vercel project settings:
   - `DATABASE_URL` — Supabase PostgreSQL connection string
   - `SUPABASE_URL` — Supabase project URL
   - `SUPABASE_ANON_KEY` — Supabase anonymous key
   - `VITE_API_URL` — Leave empty for production (frontend calls same-origin API)
6. Deploy

For a detailed step-by-step checklist, see [DEPLOYMENT.md](./DEPLOYMENT.md).

---

## Author

**Nisha** — BUS4012 Assessment 3

---

## Assessment Context

This project was developed as part of **BUS4012** (Assessment 3) at university. It demonstrates:

- Full-stack web application development (React + Python)
- RESTful API design with FastAPI
- Database design with PostgreSQL (Supabase)
- Authentication and authorization with JWT tokens
- Row Level Security (RLS) for multi-tenant data isolation
- Cloud deployment on Vercel (serverless functions)
- Environment variable management for security
- Responsive UI design with Tailwind CSS

---

## License

This project is for educational purposes as part of a university assessment.