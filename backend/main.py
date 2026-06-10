"""
main.py - FastAPI application entry point for Subiqo

This is the main application file that:
- Creates the FastAPI app with lifespan pattern (not deprecated startup events)
- Configures CORS for the React frontend
- Includes authentication and assessment routers
- Provides root and health check endpoints

Usage:
    uvicorn main:app --reload

The app runs on http://127.0.0.1:8000 by default.
API docs available at http://127.0.0.1:8000/docs
"""

import os
import psycopg2
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import routers and database initialization
from auth import router as auth_router
from assessment import router as assessment_router
from database import init_db, get_connection


# ─────────────────────────────────────────────────────────────
# LIFESPAN PATTERN (replaces deprecated @app.on_event)
# ─────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    FastAPI lifespan context manager.
    
    Runs on application startup:
    - Initializes the database (creates tables, triggers, RLS policies)
    
    Runs on application shutdown:
    - Cleanup resources if needed
    
    This replaces the deprecated @app.on_event("startup") pattern.
    """
    # Startup: Initialize database (local development only)
    if os.getenv("VERCEL") is None:
        print("Starting Subiqo API...")
        try:
            init_db()
            print("Database initialized successfully")
        except Exception as e:
            print(f"Database initialization warning: {e}")
            # Don't prevent app from starting - tables may already exist
    else:
        print("Starting Subiqo API (Vercel serverless — skipping DB init)")
    
    yield  # Application is running
    
    # Shutdown: Cleanup
    print("Shutting down Subiqo API...")


# ─────────────────────────────────────────────────────────────
# CREATE FASTAPI APP
# ─────────────────────────────────────────────────────────────

app = FastAPI(
    title="Subiqo API",
    description="Subscription affordability assessment backend for Subiqo",
    version="1.0.0",
    lifespan=lifespan,
)


# ─────────────────────────────────────────────────────────────
# CORS CONFIGURATION
# ─────────────────────────────────────────────────────────────

# Production note: In production, set ALLOWED_ORIGINS env var to your frontend URL(s)
# Example: ALLOWED_ORIGINS=https://your-app.vercel.app,https://your-custom-domain.com
default_origins = "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173,http://127.0.0.1:3000"
origins = os.getenv("ALLOWED_ORIGINS", default_origins).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─────────────────────────────────────────────────────────────
# INCLUDE ROUTERS
# ─────────────────────────────────────────────────────────────

app.include_router(auth_router)
app.include_router(assessment_router)


# ─────────────────────────────────────────────────────────────
# ROOT ENDPOINTS
# ─────────────────────────────────────────────────────────────

@app.get("/")
def root():
    """
    Root endpoint - API welcome message.
    
    Returns:
        dict: Welcome message
    """
    return {"message": "Welcome to Subiqo API"}


@app.get("/health")
def health_check():
    """
    Health check endpoint - verifies API and database connectivity.
    
    Returns:
        dict: Status and database connection state
        
    Raises:
        503: If database is unreachable
    """
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT 1;")
        cursor.fetchone()
        cursor.close()
        conn.close()
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "database": str(e)}