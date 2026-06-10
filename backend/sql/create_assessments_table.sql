-- Create assessments table for subscription affordability assessments
CREATE TABLE IF NOT EXISTS public.assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subscription_name TEXT NOT NULL,
    category TEXT NOT NULL,
    cost NUMERIC NOT NULL,
    billing_cycle TEXT NOT NULL,
    income NUMERIC NOT NULL,
    essential_expenses NUMERIC NOT NULL,
    current_subscription_spend NUMERIC NOT NULL,
    savings_goal NUMERIC NOT NULL,
    available_budget NUMERIC NOT NULL,
    monthly_cost NUMERIC NOT NULL,
    impact_percentage NUMERIC NOT NULL,
    recommendation_status TEXT NOT NULL,
    recommendation_message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);