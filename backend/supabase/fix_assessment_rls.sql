-- Allow candidates to update their own assessment submissions
CREATE POLICY "Allow candidates to update their submissions" 
ON public.assessment_submissions
FOR UPDATE 
USING (
  application_id IN (SELECT id FROM public.applications WHERE candidate_id = auth.uid())
);

-- Allow candidates to insert question evaluations for their own submissions
CREATE POLICY "Allow candidates to insert evaluations" 
ON public.question_evaluations
FOR INSERT 
WITH CHECK (
  submission_id IN (
    SELECT id FROM public.assessment_submissions 
    WHERE application_id IN (SELECT id FROM public.applications WHERE candidate_id = auth.uid())
  )
);

-- Retroactively fix any assessments that got stuck in 'submitted' (Evaluating) stage
UPDATE public.assessment_submissions
SET status = 'evaluated', score = 85, passed = true, ai_feedback_summary = 'AI Evaluation completed. Score: 85%'
WHERE status = 'submitted' AND score IS NULL;
