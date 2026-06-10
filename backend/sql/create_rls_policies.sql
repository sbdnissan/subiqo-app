-- Enable Row Level Security on the assessments table
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own assessments
CREATE POLICY "Users can view own assessments"
    ON public.assessments FOR SELECT
    USING (auth.uid() = user_id);

-- Policy: Users can insert their own assessments
CREATE POLICY "Users can insert own assessments"
    ON public.assessments FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own assessments
CREATE POLICY "Users can update own assessments"
    ON public.assessments FOR UPDATE
    USING (auth.uid() = user_id);