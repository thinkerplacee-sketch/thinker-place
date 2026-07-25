-- seed.sql
-- Seed default jobs
INSERT INTO public.jobs (id, title, department, location, type, experience_level, salary_range, description, requirements, status)
VALUES
  ('a8b3d6c7-3b2d-4e5f-8a1b-9c2d3e4f5a6b', 'Full Stack Developer', 'Engineering', 'Bangalore, India', 'Full-time', 'Senior (5-8 years)', '₹18,00,000 - ₹24,00,000', 'We are looking for a Senior Full Stack Developer proficient in React, Node.js, and PostgreSQL to design and scale web applications.', 'React, Node.js, TypeScript, PostgreSQL, REST APIs, Git', 'Published'),
  ('b9c4e7d8-4c3e-4f6e-9b2c-0d3e4f5a6b7c', 'Product Manager', 'Product', 'Remote (India)', 'Full-time', 'Mid-Senior (3-5 years)', '₹15,00,000 - ₹20,00,000', 'Lead cross-functional engineering and design squads to specify, build, and deploy recruitment automation tools.', 'Product Lifecycle, Agile/Scrum, Jira, Product Analytics, Customer Discovery', 'Published'),
  ('c0d5f8e9-5d4f-4e7f-0c3d-1e4f5a6b7c8d', 'UI/UX Designer', 'Design', 'Mumbai, India', 'Full-time', 'Mid (2-4 years)', '₹10,00,000 - ₹14,00,000', 'Design modern, responsive, and stunning interfaces for our suite of recruitment automation dashboards and landing pages.', 'Figma, Visual Design, Typography, Prototyping, Design Systems', 'Published'),
  ('d1e6e9fa-6e5e-4f8e-1d4e-2f5a6b7c8d9e', 'Data Analyst', 'Data Science', 'Bangalore, India', 'Full-time', 'Associate (1-3 years)', '₹8,00,000 - ₹12,00,000', 'Derive core analytical insights, structure recruitment funnel metrics, and create dynamic performance reports.', 'SQL, Python/R, Tableau/PowerBI, Excel, Statistical Modeling', 'Published'),
  ('e2f7f0fb-7f6e-4e9f-2e5f-3f6a7b8c9d0e', 'DevOps Engineer', 'Engineering', 'Remote (India)', 'Full-time', 'Senior (5+ years)', '₹20,00,000 - ₹28,00,000', 'Design, build, and maintain secure CI/CD pipelines and configure cloud infrastructure resources on AWS.', 'AWS, Docker, Kubernetes, Terraform, GitHub Actions, Linux administration', 'Published');

-- Seed default email templates
INSERT INTO public.email_templates (name, subject, body)
VALUES
  ('Job Application Received', 'Application Received: {{job_title}} at AcmeCorp', 'Hi {{candidate_name}},\n\nThank you for applying for the position of {{job_title}} at AcmeCorp. We have successfully received your application.\n\nOur team is currently reviewing your resume and credentials. We will update you shortly.\n\nBest regards,\nAcmeCorp Recruitment Team'),
  ('Resume Screened', 'ATS Screening Update: {{job_title}}', 'Hi {{candidate_name}},\n\nGood news! Your resume has been parsed and matches our requirements for {{job_title}} with an ATS score of {{ats_score}}%.\n\nWe have scheduled an automated assessment for you to proceed. Please log into the candidate portal to complete it.\n\nBest regards,\nAcmeCorp Recruitment Team'),
  ('Assessment Assigned', 'Assessment Assigned: {{job_title}}', 'Hi {{candidate_name}},\n\nPlease complete the online assessment assigned for the {{job_title}} role. The duration is {{duration_minutes}} minutes.\n\nGood luck!\n\nBest regards,\nAcmeCorp Recruitment Team'),
  ('Interview Scheduled', 'Interview Scheduled: {{job_title}}', 'Hi {{candidate_name}},\n\nYour {{interview_type}} interview has been scheduled for {{scheduled_at}}.\n\nMeeting link: {{meeting_link}}\n\nPlease be on time.\n\nBest regards,\nAcmeCorp Recruitment Team'),
  ('Offer Generated', 'Job Offer: {{job_title}} at AcmeCorp', 'Hi {{candidate_name}},\n\nWe are thrilled to offer you the position of {{job_title}} at AcmeCorp! Please review the attached terms in your candidate dashboard and sign electronically to accept.\n\nStart date: {{start_date}}\nSalary: {{salary}}\n\nBest regards,\nAcmeCorp Recruitment Team');

-- Seed initial settings (SMTP Enabled = False by default)
INSERT INTO public.settings (key, value)
VALUES
  ('smtp_config', '{"enabled": false, "host": "smtp.mailgun.org", "port": 587, "user": "", "password": "", "from_email": "recruitment@acmetech.com"}'::jsonb),
  ('platform_rules', '{"allow_external_emails": true, "corporate_email_only": false}'::jsonb);
