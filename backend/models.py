"""
models.py - Pydantic models for request/response validation

Defines the data schemas used by the API endpoints:
- Authentication request/response models
- Assessment creation and response models
- Decision response model matching frontend types
"""

from pydantic import BaseModel, EmailStr


# ─────────────────────────────────────────────────────────────
# AUTHENTICATION MODELS
# ─────────────────────────────────────────────────────────────

class SignupRequest(BaseModel):
    """Request body for POST /auth/signup"""
    email: str
    password: str


class LoginRequest(BaseModel):
    """Request body for POST /auth/login"""
    email: str
    password: str


class AuthResponse(BaseModel):
    """Response from authentication endpoints"""
    access_token: str
    token_type: str
    user_id: str
    email: str


# ─────────────────────────────────────────────────────────────
# ASSESSMENT MODELS
# ─────────────────────────────────────────────────────────────

class AssessmentCreate(BaseModel):
    """
    Request body for POST /assessments
    
    Contains all user inputs needed for affordability calculation:
    - Subscription details (name, category, cost, billing cycle)
    - Financial details (income, expenses, subscriptions, savings)
    """
    subscription_name: str
    category: str
    cost: float
    billing_cycle: str  # "monthly" or "yearly"
    income: float
    essential_expenses: float
    current_subscription_spend: float
    savings_goal: float


class AssessmentResponse(BaseModel):
    """
    Full assessment record returned from the API.
    
    Includes all original inputs plus calculated fields:
    - available_budget
    - monthly_cost
    - impact_percentage
    - recommendation_status
    - recommendation_message
    """
    id: str
    user_id: str
    subscription_name: str
    category: str
    cost: float
    billing_cycle: str
    income: float
    essential_expenses: float
    current_subscription_spend: float
    savings_goal: float
    available_budget: float
    monthly_cost: float
    impact_percentage: float
    recommendation_status: str
    recommendation_message: str
    created_at: str


# ─────────────────────────────────────────────────────────────
# DECISION MODEL (matches frontend Decision type)
# ─────────────────────────────────────────────────────────────

class DecisionResponse(BaseModel):
    """
    Recommendation decision returned by the assessment.
    Matches the frontend's Decision interface:
    { status: 'recommended' | 'reconsider' | 'not-recommended', message: string }
    """
    status: str
    message: str