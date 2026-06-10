"""
assessment.py - Assessment router for Subiqo

Handles subscription affordability assessments:
- POST /assessments   - Create a new assessment (calculates affordability server-side)
- GET  /assessments   - List all assessments for the authenticated user
- GET  /assessments/{id} - Get a specific assessment by ID

The affordability calculation follows the exact Assessment 2 logic:
1. available_budget = income - essential_expenses - current_subscription_spend - savings_goal
2. monthly_cost = cost / 12 if yearly, else cost
3. impact_percentage = (monthly_cost / available_budget) * 100
4. Decision rules based on available_budget and impact_percentage

Note on production security:
- In production, token validation would use JWT verification locally
  rather than calling the Supabase Auth API for every request
- Assessment data should be validated more thoroughly
- Rate limiting should be applied to prevent abuse
"""

import os
import requests
from fastapi import APIRouter, HTTPException, Depends, Header
from typing import Optional
from dotenv import load_dotenv
from database import get_connection
from models import AssessmentCreate, AssessmentResponse

# Load environment variables
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")

# Create router with /assessments prefix
router = APIRouter(tags=["Assessments"])


def get_current_user_id(authorization: Optional[str] = Header(None)) -> str:
    """
    Extract and verify the user ID from the Bearer token.
    
    Calls Supabase Auth REST API to validate the token and retrieve the user ID.
    
    Production note: In production, you would verify the JWT locally using
    the Supabase JWT secret, avoiding an API call on every request.
    
    Args:
        authorization: Authorization header value (Bearer <token>)
        
    Returns:
        str: The authenticated user's UUID
        
    Raises:
        HTTPException 401: Missing or invalid authorization header
        HTTPException 401: Invalid or expired token
    """
    if not authorization:
        raise HTTPException(status_code=401, detail="Authorization header missing")
    
    # Extract token from "Bearer <token>" format
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(status_code=401, detail="Invalid authorization header format")
    
    token = parts[1]
    
    # Verify token by calling Supabase Auth REST API
    response = requests.get(
        f"{SUPABASE_URL}/auth/v1/user",
        headers={
            "apikey": SUPABASE_ANON_KEY,
            "Authorization": f"Bearer {token}",
        },
    )
    
    if response.status_code == 200:
        user_data = response.json()
        return user_data.get("id", "")
    else:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


def calculate_affordability(data: AssessmentCreate) -> dict:
    """
    Calculate subscription affordability using the exact Assessment 2 logic.
    
    Step 1: available_budget = income - essential_expenses
                               - current_subscription_spend - savings_goal
    Step 2: monthly_cost = cost / 12 if yearly, else cost
    Step 3: impact_percentage = (monthly_cost / available_budget) * 100
    Step 4: Apply decision rules
    
    Args:
        data: AssessmentCreate containing all input values
        
    Returns:
        dict with keys: available_budget, monthly_cost, impact_percentage,
                        recommendation_status, recommendation_message
    """
    # Step 1: Calculate available discretionary budget
    available_budget = (
        data.income
        - data.essential_expenses
        - data.current_subscription_spend
        - data.savings_goal
    )
    
    # Step 2: Convert yearly cost to monthly if needed
    if data.billing_cycle == "yearly":
        monthly_cost = data.cost / 12
    else:
        monthly_cost = data.cost
    
    # Step 3: Calculate impact percentage
    if available_budget > 0:
        impact_percentage = (monthly_cost / available_budget) * 100
    else:
        impact_percentage = 0
    
    # Step 4: Apply decision rules
    if available_budget <= 0:
        recommendation_status = "not-recommended"
        recommendation_message = (
            "Your current budget allocation leaves no room for additional subscriptions. "
            "Consider adjusting your savings goal or reviewing existing subscriptions first."
        )
    elif impact_percentage > 25:
        recommendation_status = "not-recommended"
        recommendation_message = (
            f"This subscription would consume {impact_percentage:.1f}% of your available "
            f"discretionary budget (${monthly_cost:.2f} from ${available_budget:.2f} available), "
            f"exceeding the recommended 25% threshold."
        )
    elif impact_percentage >= 10:
        recommendation_status = "reconsider"
        recommendation_message = (
            f"This subscription would use {impact_percentage:.1f}% of your available "
            f"discretionary budget (${monthly_cost:.2f} from ${available_budget:.2f} available). "
            f"While manageable, you may want to consider if this aligns with your financial priorities."
        )
    else:
        recommendation_status = "recommended"
        recommendation_message = (
            f"Great choice! This subscription uses only {impact_percentage:.1f}% of your available "
            f"discretionary budget (${monthly_cost:.2f} from ${available_budget:.2f} available). "
            f"You can comfortably afford this while maintaining your savings goals."
        )
    
    return {
        "available_budget": round(available_budget, 2),
        "monthly_cost": round(monthly_cost, 2),
        "impact_percentage": round(impact_percentage, 2),
        "recommendation_status": recommendation_status,
        "recommendation_message": recommendation_message,
    }


@router.post("/assessments", response_model=AssessmentResponse)
def create_assessment(
    data: AssessmentCreate,
    user_id: str = Depends(get_current_user_id),
):
    """
    Create a new subscription affordability assessment.
    
    Flow:
    1. Authenticate user via Bearer token
    2. Calculate affordability (available_budget, monthly_cost, impact_percentage)
    3. Determine recommendation status and message
    4. Save to assessments table in Supabase
    5. Return the full assessment record
    
    Args:
        data: AssessmentCreate with subscription and financial details
        user_id: Extracted from Bearer token (via dependency)
        
    Returns:
        AssessmentResponse: Complete assessment record with calculated fields
        
    Raises:
        HTTPException 500: Database error
    """
    # Calculate affordability
    result = calculate_affordability(data)
    
    # Save to database
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # INSERT the assessment record
        # Note: RLS policies require the user_id to match auth.uid()
        # Since we're using the service connection, we insert directly
        insert_query = """
            INSERT INTO public.assessments (
                user_id, subscription_name, category, cost, billing_cycle,
                income, essential_expenses, current_subscription_spend, savings_goal,
                available_budget, monthly_cost, impact_percentage,
                recommendation_status, recommendation_message
            ) VALUES (
                %s, %s, %s, %s, %s,
                %s, %s, %s, %s,
                %s, %s, %s,
                %s, %s
            )
            RETURNING id, user_id, subscription_name, category, cost, billing_cycle,
                      income, essential_expenses, current_subscription_spend, savings_goal,
                      available_budget, monthly_cost, impact_percentage,
                      recommendation_status, recommendation_message, created_at;
        """
        
        cursor.execute(insert_query, (
            user_id,
            data.subscription_name,
            data.category,
            data.cost,
            data.billing_cycle,
            data.income,
            data.essential_expenses,
            data.current_subscription_spend,
            data.savings_goal,
            result["available_budget"],
            result["monthly_cost"],
            result["impact_percentage"],
            result["recommendation_status"],
            result["recommendation_message"],
        ))
        
        row = cursor.fetchone()
        conn.commit()
        cursor.close()
        
        # Build response from the returned row
        return AssessmentResponse(
            id=str(row[0]),
            user_id=str(row[1]),
            subscription_name=row[2],
            category=row[3],
            cost=float(row[4]),
            billing_cycle=row[5],
            income=float(row[6]),
            essential_expenses=float(row[7]),
            current_subscription_spend=float(row[8]),
            savings_goal=float(row[9]),
            available_budget=float(row[10]),
            monthly_cost=float(row[11]),
            impact_percentage=float(row[12]),
            recommendation_status=row[13],
            recommendation_message=row[14],
            created_at=row[15].isoformat(),
        )
        
    except Exception as e:
        if conn:
            conn.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    finally:
        if conn:
            conn.close()


@router.get("/assessments", response_model=list[AssessmentResponse])
def get_assessments(user_id: str = Depends(get_current_user_id)):
    """
    Get all assessments for the authenticated user.
    
    Args:
        user_id: Extracted from Bearer token (via dependency)
        
    Returns:
        list[AssessmentResponse]: All assessment records for the user
        
    Raises:
        HTTPException 500: Database error
    """
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT id, user_id, subscription_name, category, cost, billing_cycle,
                   income, essential_expenses, current_subscription_spend, savings_goal,
                   available_budget, monthly_cost, impact_percentage,
                   recommendation_status, recommendation_message, created_at
            FROM public.assessments
            WHERE user_id = %s
            ORDER BY created_at DESC;
        """, (user_id,))
        
        rows = cursor.fetchall()
        cursor.close()
        
        assessments = []
        for row in rows:
            assessments.append(AssessmentResponse(
                id=str(row[0]),
                user_id=str(row[1]),
                subscription_name=row[2],
                category=row[3],
                cost=float(row[4]),
                billing_cycle=row[5],
                income=float(row[6]),
                essential_expenses=float(row[7]),
                current_subscription_spend=float(row[8]),
                savings_goal=float(row[9]),
                available_budget=float(row[10]),
                monthly_cost=float(row[11]),
                impact_percentage=float(row[12]),
                recommendation_status=row[13],
                recommendation_message=row[14],
                created_at=row[15].isoformat(),
            ))
        
        return assessments
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    finally:
        if conn:
            conn.close()


@router.get("/assessments/{assessment_id}", response_model=AssessmentResponse)
def get_assessment(
    assessment_id: str,
    user_id: str = Depends(get_current_user_id),
):
    """
    Get a specific assessment by ID.
    
    The RLS policy ensures users can only access their own assessments.
    
    Args:
        assessment_id: UUID of the assessment to retrieve
        user_id: Extracted from Bearer token (via dependency)
        
    Returns:
        AssessmentResponse: The requested assessment record
        
    Raises:
        HTTPException 404: Assessment not found
        HTTPException 500: Database error
    """
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT id, user_id, subscription_name, category, cost, billing_cycle,
                   income, essential_expenses, current_subscription_spend, savings_goal,
                   available_budget, monthly_cost, impact_percentage,
                   recommendation_status, recommendation_message, created_at
            FROM public.assessments
            WHERE id = %s AND user_id = %s;
        """, (assessment_id, user_id))
        
        row = cursor.fetchone()
        cursor.close()
        
        if not row:
            raise HTTPException(status_code=404, detail="Assessment not found")
        
        return AssessmentResponse(
            id=str(row[0]),
            user_id=str(row[1]),
            subscription_name=row[2],
            category=row[3],
            cost=float(row[4]),
            billing_cycle=row[5],
            income=float(row[6]),
            essential_expenses=float(row[7]),
            current_subscription_spend=float(row[8]),
            savings_goal=float(row[9]),
            available_budget=float(row[10]),
            monthly_cost=float(row[11]),
            impact_percentage=float(row[12]),
            recommendation_status=row[13],
            recommendation_message=row[14],
            created_at=row[15].isoformat(),
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    finally:
        if conn:
            conn.close()