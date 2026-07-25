-- supabase/migrations/20260702010000_optimizations.sql

-- Composite index for fast lookup of candidate job applications
CREATE INDEX IF NOT EXISTS idx_applications_candidate_job ON public.applications (candidate_id, job_id);

-- Index for stage query filtering in candidate pipelines
CREATE INDEX IF NOT EXISTS idx_applications_status ON public.applications (status);

-- Index for scheduled calendar slots and panel listings
CREATE INDEX IF NOT EXISTS idx_interviews_scheduled_at ON public.interviews (scheduled_at);

-- Index for reverse chronological audit logs searching
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs (created_at DESC);

-- Helper performance view for hiring funnel percentages
CREATE OR REPLACE VIEW public.hiring_funnel_view AS
SELECT 
  status AS stage,
  count(id) AS value,
  round((count(id) * 100.0) / nullif((SELECT count(*) FROM public.applications), 0), 1) AS pct
FROM public.applications
GROUP BY status;

-- Helper performance view for average days to hire
CREATE OR REPLACE VIEW public.avg_time_to_hire_view AS
SELECT
  j.title AS job_title,
  round(avg(extract(day from (a.updated_at - a.created_at))), 1) AS avg_days_to_hire
FROM public.applications a
JOIN public.jobs j ON a.job_id = j.id
WHERE a.status = 'Hired'
GROUP BY j.title;
