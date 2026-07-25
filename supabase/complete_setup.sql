-- supabase/complete_setup.sql
-- Run this script in your Supabase SQL Editor to add all missing columns, AI evaluation tables, indexes, and profile fields!

-- 1. Add missing columns to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS date_of_birth DATE,
ADD COLUMN IF NOT EXISTS location TEXT,
ADD COLUMN IF NOT EXISTS nationality TEXT,
ADD COLUMN IF NOT EXISTS current_title TEXT,
ADD COLUMN IF NOT EXISTS current_company TEXT,
ADD COLUMN IF NOT EXISTS total_experience TEXT,
ADD COLUMN IF NOT EXISTS notice_period TEXT,
ADD COLUMN IF NOT EXISTS summary TEXT,
ADD COLUMN IF NOT EXISTS experience JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS education JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS skills JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS languages JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
ADD COLUMN IF NOT EXISTS portfolio_url TEXT;

-- 2. Add missing columns to applications (Fixes the "Could not find 'answers' column" error!)
ALTER TABLE public.applications
ADD COLUMN IF NOT EXISTS resume_url TEXT,
ADD COLUMN IF NOT EXISTS answers JSONB DEFAULT '{}'::jsonb;

-- 3. Add AI generation fields to assessments table
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS generated_by_ai BOOLEAN DEFAULT false;
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS candidate_id UUID REFERENCES profiles(id);

-- 4. Enhance assessment_submissions table
ALTER TABLE assessment_submissions ADD COLUMN IF NOT EXISTS ai_feedback_summary TEXT;
ALTER TABLE assessment_submissions ADD COLUMN IF NOT EXISTS strengths TEXT[];
ALTER TABLE assessment_submissions ADD COLUMN IF NOT EXISTS weaknesses TEXT[];
ALTER TABLE assessment_submissions ADD COLUMN IF NOT EXISTS time_taken_seconds INT;
ALTER TABLE assessment_submissions ADD COLUMN IF NOT EXISTS override_reason TEXT;
ALTER TABLE assessment_submissions ADD COLUMN IF NOT EXISTS overridden_by UUID REFERENCES profiles(id);
ALTER TABLE assessment_submissions ADD COLUMN IF NOT EXISTS overridden_at TIMESTAMP;

-- 5. Create question_evaluations table
CREATE TABLE IF NOT EXISTS question_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID REFERENCES assessment_submissions(id) ON DELETE CASCADE,
    question_id UUID REFERENCES assessment_questions(id) ON DELETE CASCADE,
    score INT,
    feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 6. Create promotion_history table
CREATE TABLE IF NOT EXISTS promotion_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID REFERENCES applications(id) ON DELETE CASCADE,
    promoted_by UUID REFERENCES profiles(id),
    previous_stage VARCHAR(50),
    new_stage VARCHAR(50),
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 7. Add RLS Policies for new tables
ALTER TABLE question_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotion_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Enable read access for all users on question_evaluations" ON question_evaluations;
CREATE POLICY "Enable read access for all users on question_evaluations"
    ON question_evaluations FOR SELECT USING (true);

DROP POLICY IF EXISTS "Enable write access for all users on question_evaluations" ON question_evaluations;
CREATE POLICY "Enable write access for all users on question_evaluations"
    ON question_evaluations FOR INSERT WITH CHECK (true);
    
DROP POLICY IF EXISTS "Enable update access for all users on question_evaluations" ON question_evaluations;
CREATE POLICY "Enable update access for all users on question_evaluations"
    ON question_evaluations FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow read access for all users on promotion_history" ON promotion_history;
CREATE POLICY "Allow read access for all users on promotion_history"
    ON promotion_history FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow write access for all users on promotion_history" ON promotion_history;
CREATE POLICY "Allow write access for all users on promotion_history"
    ON promotion_history FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow users to insert self notifications" ON public.notifications;
CREATE POLICY "Allow users to insert self notifications" ON public.notifications
    FOR INSERT WITH CHECK (user_id = auth.uid());

-- 8. Add performance indexes and views
CREATE INDEX IF NOT EXISTS idx_applications_candidate_job ON public.applications (candidate_id, job_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON public.applications (status);
CREATE INDEX IF NOT EXISTS idx_interviews_scheduled_at ON public.interviews (scheduled_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs (created_at DESC);

CREATE OR REPLACE VIEW public.hiring_funnel_view AS
SELECT 
  status AS stage,
  count(id) AS value,
  round((count(id) * 100.0) / nullif((SELECT count(*) FROM public.applications), 0), 1) AS pct
FROM public.applications
GROUP BY status;

CREATE OR REPLACE VIEW public.avg_time_to_hire_view AS
SELECT
  j.title AS job_title,
  round(avg(extract(day from (a.updated_at - a.created_at))), 1) AS avg_days_to_hire
FROM public.applications a
JOIN public.jobs j ON a.job_id = j.id
WHERE a.status = 'Hired'
GROUP BY j.title;

-- 9. Force Supabase PostgREST API to reload its schema cache immediately!
NOTIFY pgrst, 'reload schema';
