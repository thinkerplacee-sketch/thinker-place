-- Allow candidates to update their own application status when they accept an offer
CREATE POLICY "Allow candidates to update self applications" 
ON public.applications
FOR UPDATE 
USING (candidate_id = auth.uid());

-- Retroactively fix any applications that got stuck in 'Offer' stage but already have an 'Accepted' offer
UPDATE public.applications a
SET status = 'Hired'
FROM public.offer_letters o
WHERE a.id = o.application_id AND o.status = 'Accepted' AND a.status != 'Hired';
