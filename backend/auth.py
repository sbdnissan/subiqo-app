"""
auth.py - Authentication router for Subiqo

Handles user registration and login by calling the Supabase Auth REST API.

Endpoints:
- POST /auth/signup - Register a new user
- POST /auth/login  - Sign in an existing user

Both endpoints return an access token that must be included in subsequent
API requests as a Bearer token in the Authorization header.

Note on production security:
- In a production app, you would implement rate limiting on auth endpoints
- Passwords should never be logged or stored in application databases
- Token refresh and expiry handling would be more robust
- Supabase Auth handles password hashing securely server-side
"""

import os
import re
import requests
from fastapi import APIRouter, HTTPException
from dotenv import load_dotenv
from models import SignupRequest, LoginRequest, AuthResponse

# Load environment variables
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")

# Create router with /auth prefix
router = APIRouter(prefix="/auth", tags=["Authentication"])


def validate_email(email: str) -> bool:
    """
    Validate email format using regex.
    
    Args:
        email: Email address string to validate
        
    Returns:
        bool: True if email format is valid
    """
    email_regex = r'^[^\s@]+@[^\s@]+\.[^\s@]+$'
    return bool(re.match(email_regex, email))


def validate_password(password: str) -> bool:
    """
    Validate password meets minimum length requirement.
    
    Args:
        password: Password string to validate
        
    Returns:
        bool: True if password is at least 6 characters
    """
    return len(password) >= 6


@router.post("/signup", response_model=AuthResponse)
def signup(request: SignupRequest):
    """
    Register a new user with Supabase Auth.
    
    Flow:
    1. Validate email format and password length
    2. Call Supabase Auth REST API to create user
    3. Supabase trigger auto-creates profile row in profiles table
    4. Return access token and user details
    
    Args:
        request: SignupRequest containing email and password
        
    Returns:
        AuthResponse: access_token, token_type, user_id, email
        
    Raises:
        HTTPException 400: Invalid email/password format or duplicate email
        HTTPException 500: Supabase API error
    """
    # Validate email format
    if not validate_email(request.email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address")
    
    # Validate password length
    if not validate_password(request.password):
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    
    # Call Supabase Auth REST API to sign up
    # Production note: In production, you would add rate limiting here
    response = requests.post(
        f"{SUPABASE_URL}/auth/v1/signup",
        headers={
            "apikey": SUPABASE_ANON_KEY,
            "Content-Type": "application/json",
        },
        json={
            "email": request.email,
            "password": request.password,
        },
    )
    
    # Handle Supabase response
    if response.status_code == 200:
        data = response.json()
        
        # Supabase signup returns user data
        # The access_token may be in the session or we may need to sign in
        user_id = data.get("user", {}).get("id", "")
        
        # If signup returns a session (email confirmation disabled), use it
        if data.get("access_token"):
            return AuthResponse(
                access_token=data["access_token"],
                token_type="bearer",
                user_id=user_id,
                email=request.email,
            )
        
        # If no session returned (email confirmation enabled), auto-login
        login_response = requests.post(
            f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
            headers={
                "apikey": SUPABASE_ANON_KEY,
                "Content-Type": "application/json",
            },
            json={
                "email": request.email,
                "password": request.password,
            },
        )
        
        if login_response.status_code == 200:
            login_data = login_response.json()
            return AuthResponse(
                access_token=login_data["access_token"],
                token_type="bearer",
                user_id=login_data.get("user", {}).get("id", user_id),
                email=request.email,
            )
        
        # Signup succeeded but login failed - return user_id without token
        return AuthResponse(
            access_token="",
            token_type="bearer",
            user_id=user_id,
            email=request.email,
        )
    
    else:
        # Parse Supabase error message
        error_data = response.json()
        error_msg = error_data.get("msg", error_data.get("message", "Signup failed"))
        raise HTTPException(status_code=400, detail=error_msg)


@router.post("/login", response_model=AuthResponse)
def login(request: LoginRequest):
    """
    Sign in an existing user with Supabase Auth.
    
    Flow:
    1. Validate email format and password length
    2. Call Supabase Auth REST API with password grant
    3. Return access token and user details
    
    Args:
        request: LoginRequest containing email and password
        
    Returns:
        AuthResponse: access_token, token_type, user_id, email
        
    Raises:
        HTTPException 400: Invalid email/password format
        HTTPException 401: Invalid credentials
        HTTPException 500: Supabase API error
    """
    # Validate email format
    if not validate_email(request.email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address")
    
    # Validate password length
    if not validate_password(request.password):
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    
    # Call Supabase Auth REST API to sign in
    response = requests.post(
        f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
        headers={
            "apikey": SUPABASE_ANON_KEY,
            "Content-Type": "application/json",
        },
        json={
            "email": request.email,
            "password": request.password,
        },
    )
    
    if response.status_code == 200:
        data = response.json()
        return AuthResponse(
            access_token=data["access_token"],
            token_type="bearer",
            user_id=data.get("user", {}).get("id", ""),
            email=request.email,
        )
    else:
        error_data = response.json()
        error_msg = error_data.get("error_description", error_data.get("msg", "Invalid login credentials"))
        raise HTTPException(status_code=401, detail=error_msg)