-- Create a secure function to check for admin status to prevent RLS infinite recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing infinite-recursion policies
DROP POLICY IF EXISTS "Allow admin full access to profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow admin full access to jobs" ON public.jobs;
DROP POLICY IF EXISTS "Allow public read access to published jobs" ON public.jobs;
DROP POLICY IF EXISTS "Allow admin full access to applications" ON public.applications;
DROP POLICY IF EXISTS "Allow admin full access to resumes" ON public.resumes;
DROP POLICY IF EXISTS "Allow admin full access to assessments" ON public.assessments;
DROP POLICY IF EXISTS "Allow admin full access to assessment_submissions" ON public.assessment_submissions;
DROP POLICY IF EXISTS "Allow admin full access to interviews" ON public.interviews;
DROP POLICY IF EXISTS "Allow admin full access to offer_letters" ON public.offer_letters;
DROP POLICY IF EXISTS "Allow admin full access to calendar_events" ON public.calendar_events;
DROP POLICY IF EXISTS "Allow admin full access to email_templates" ON public.email_templates;
DROP POLICY IF EXISTS "Allow admin access to settings" ON public.settings;
DROP POLICY IF EXISTS "Allow admin access to audit logs" ON public.audit_logs;

-- Recreate policies using the secure function
CREATE POLICY "Allow admin full access to profiles" ON public.profiles USING (public.is_admin());
CREATE POLICY "Allow admin full access to jobs" ON public.jobs USING (public.is_admin());
CREATE POLICY "Allow public read access to published jobs" ON public.jobs FOR SELECT USING (status = 'Published' OR public.is_admin());
CREATE POLICY "Allow admin full access to applications" ON public.applications USING (public.is_admin());
CREATE POLICY "Allow admin full access to resumes" ON public.resumes USING (public.is_admin());
CREATE POLICY "Allow admin full access to assessments" ON public.assessments USING (public.is_admin());
CREATE POLICY "Allow admin full access to assessment_submissions" ON public.assessment_submissions USING (public.is_admin());
CREATE POLICY "Allow admin full access to interviews" ON public.interviews USING (public.is_admin());
CREATE POLICY "Allow admin full access to offer_letters" ON public.offer_letters USING (public.is_admin());
CREATE POLICY "Allow admin full access to calendar_events" ON public.calendar_events USING (public.is_admin());
CREATE POLICY "Allow admin full access to email_templates" ON public.email_templates USING (public.is_admin());
CREATE POLICY "Allow admin access to settings" ON public.settings USING (public.is_admin());
CREATE POLICY "Allow admin access to audit logs" ON public.audit_logs USING (public.is_admin());
