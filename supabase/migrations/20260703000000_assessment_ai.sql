-- Add AI generation fields to assessments table
ALTER TABLE assessments ADD COLUMN generated_by_ai BOOLEAN DEFAULT false;
ALTER TABLE assessments ADD COLUMN candidate_id UUID REFERENCES profiles(id);

-- Enhance assessment_submissions table
ALTER TABLE assessment_submissions ADD COLUMN ai_feedback_summary TEXT;
ALTER TABLE assessment_submissions ADD COLUMN strengths TEXT[];
ALTER TABLE assessment_submissions ADD COLUMN weaknesses TEXT[];
ALTER TABLE assessment_submissions ADD COLUMN time_taken_seconds INT;
ALTER TABLE assessment_submissions ADD COLUMN override_reason TEXT;
ALTER TABLE assessment_submissions ADD COLUMN overridden_by UUID REFERENCES profiles(id);
ALTER TABLE assessment_submissions ADD COLUMN overridden_at TIMESTAMP;

-- Create question_evaluations table
CREATE TABLE IF NOT EXISTS question_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID REFERENCES assessment_submissions(id) ON DELETE CASCADE,
    question_id UUID REFERENCES assessment_questions(id) ON DELETE CASCADE,
    score INT,
    feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create promotion_history table
CREATE TABLE IF NOT EXISTS promotion_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID REFERENCES applications(id) ON DELETE CASCADE,
    promoted_by UUID REFERENCES profiles(id),
    previous_stage VARCHAR(50),
    new_stage VARCHAR(50),
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add RLS Policies for new tables
ALTER TABLE question_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotion_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users on question_evaluations"
    ON question_evaluations FOR SELECT USING (true);

CREATE POLICY "Enable write access for all users on question_evaluations"
    ON question_evaluations FOR INSERT WITH CHECK (true);
    
CREATE POLICY "Enable update access for all users on question_evaluations"
    ON question_evaluations FOR UPDATE USING (true);

CREATE POLICY "Allow read access for all users on promotion_history"
    ON promotion_history FOR SELECT USING (true);

CREATE POLICY "Allow write access for all users on promotion_history"
    ON promotion_history FOR INSERT WITH CHECK (true);

-- Allow users to insert their own notifications
CREATE POLICY "Allow users to insert self notifications" ON public.notifications
    FOR INSERT WITH CHECK (user_id = auth.uid());
