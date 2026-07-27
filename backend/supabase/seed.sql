-- seed.sql
-- Seed default 16 jobs across all enterprise departments
INSERT INTO public.jobs (id, title, department, location, type, experience_level, salary_range, description, requirements, status)
VALUES
  ('a8b3d6c7-3b2d-4e5f-8a1b-9c2d3e4f5a6b', '3D Model & Video Designer', 'Design', 'Andheri E, Mumbai', 'Full-time', '5-8 years', 'Not Disclosed', 'Create high-quality 3D models and engaging video content using Blender and Illustrator. Design promotional visuals and product animations.', 'Blender, Illustrator, Animation, 3D Modeling, Texturing, Lighting', 'Published'),
  ('b9c4e7d8-4c3e-4f6e-9b2c-0d3e4f5a6b7c', 'Digital Marketing Manager', 'Marketing', 'Andheri E, Mumbai', 'Full-time', '5-10 years', 'Not Disclosed', 'Develop, implement, and manage marketing campaigns to promote products. Lead integrated digital marketing campaigns from concept to execution.', 'SEO, SEM, Google Ads, Meta Ads, Marketing Automation, Digital Analytics', 'Published'),
  ('c0d5f8e9-5d4f-4e7f-0c3d-1e4f5a6b7c8d', 'E-commerce Executive', 'E-commerce', 'Mumbai, India', 'Full-time', 'Mid Level', 'Not Disclosed', 'Support the E-commerce Head in online sales strategies. Manage online store operations, order fulfillment, and promotional activities.', 'E-commerce platforms, Microsoft Office, Multitasking, Analytical skills', 'Published'),
  ('d1e6e9fa-6e5e-4f8e-1d4e-2f5a6b7c8d9e', 'E-commerce Lead', 'Sales', 'Mumbai, India', 'Full-time', '5-10 years', 'Not Disclosed', 'Develop and execute comprehensive e-commerce strategy to drive online sales and enhance digital presence. Manage key marketplace accounts.', 'E-commerce platforms, Digital Marketing, Sales Leadership, Negotiation', 'Published'),
  ('e2f7f0fb-7f6e-4e9f-2e5f-3f6a7b8c9d0e', 'Finance Lead', 'Finance', 'Mumbai, India', 'Full-time', '5-10 years', 'Not Disclosed', 'Oversee financial health, strategic planning, budgeting, forecasting, and compliance. Provide strategic financial guidance.', 'CA or MBA in Finance, Financial Modeling, ERP systems, Tax Laws', 'Published'),
  ('f3a8b1c2-1a2b-3c4d-5e6f-7a8b9c0d1e2f', 'General Trade Head', 'Sales', 'Mumbai, India', 'Full-time', 'Senior', 'Not Disclosed', 'Drive sales and expand market presence within the general trade sector. Manage relationships with distributors and retailers.', 'Toy industry experience, Negotiation, General Trade Channels, Leadership', 'Published'),
  ('0a1b2c3d-4e5f-6a7b-8c9d-0e1f2a3b4c5d', 'HR Head', 'Human Resources', 'Mumbai, India', 'Full-time', '8-10 years', 'Not Disclosed', 'Key driver in creating a positive and productive work environment. Oversee talent acquisition, employee relations, and performance management.', 'HR Best Practices, Employment Laws, Strategic Thinking, Leadership', 'Published'),
  ('1b2c3d4e-5f6a-7b8c-9d0e-1f2a3b4c5d6e', 'Institutional Sales Lead', 'Sales', 'Andheri E, Mumbai', 'Full-time', '8-12 years', 'Not Disclosed', 'Spearhead B2B sales efforts focusing on educational institutions, corporate partnerships, and bulk sales.', 'Institutional Sales, Negotiation, CRM, Relationship Building', 'Published'),
  ('2c3d4e5f-6a7b-8c9d-0e1f-2a3b4c5d6e7f', 'International Sales Lead', 'Sales', 'Mumbai, India', 'Full-time', '5-12 years', 'Not Disclosed', 'Drive sales growth and build strong customer relationships globally. Expand market presence internationally.', 'International Sales, Multilingual, CRM, Negotiation', 'Published'),
  ('3d4e5f6a-7b8c-9d0e-1f2a-3b4c5d6e7f8a', 'MIS Head', 'Information Technology', 'Mumbai, India', 'Full-time', '6-10 years', 'Not Disclosed', 'Lead the MIS function, ensuring effective implementation of systems to support business processes. Manage databases and reporting tools.', 'Database Management, Business Intelligence, Data Security, Analytical skills', 'Published'),
  ('4e5f6a7b-8c9d-0e1f-2a3b-4c5d6e7f8a9b', 'Modern Trade & Institutional Sales Head', 'Sales', 'Mumbai, India', 'Full-time', 'Senior', 'Not Disclosed', 'Lead the sales team in driving revenue growth in modern trade and institutional channels. Develop strategic sales initiatives.', 'Modern Trade, Institutional Channels, Toy Industry, Negotiation', 'Published'),
  ('5f6a7b8c-9d0e-1f2a-3b4c-5d6e7f8a9b0c', 'Marketing Lead', 'Marketing', 'Mumbai, India', 'Full-time', '6-8 years', 'Not Disclosed', 'Develop and execute comprehensive marketing strategies. Oversee market research, product positioning, and advertising.', 'Product Marketing, Digital Marketing, Strategic Thinking, Leadership', 'Published'),
  ('6a7b8c9d-0e1f-2a3b-4c5d-6e7f8a9b0c1d', 'Modern Trade Executive', 'Sales', 'Mumbai, India', 'Full-time', 'Mid Level', 'Not Disclosed', 'Support implementation of sales strategies and manage relationships with key modern trade partners. Ensure successful product placement.', 'Sales Support, Relationship Building, Microsoft Office, Multitasking', 'Published'),
  ('7b8c9d0e-1f2a-3b4c-5d6e-7f8a9b0c1d2e', 'Online Sales & Marketing Manager', 'Marketing', 'Andheri E, Mumbai', 'Full-time', '8-12 years', 'Not Disclosed', 'Lead and execute digital sales strategies. Optimize e-commerce platforms and plan digital marketing campaigns.', 'SEO, SEM, E-commerce (Shopify/Amazon), Google Analytics, Digital Marketing', 'Published'),
  ('8c9d0e1f-2a3b-4c5d-6e7f-8a9b0c1d2e3f', 'Operations Executive', 'Operations', 'Mumbai, India', 'Full-time', 'Mid Level', 'Not Disclosed', 'Support day-to-day operations, ensuring efficiency, quality, and timely delivery. Assist in supply chain coordination and inventory control.', 'Operations Best Practices, Data Analysis, Microsoft Office, Organizational skills', 'Published'),
  ('9d0e1f2a-3b4c-5d6e-7f8a-9b0c1d2e3f4a', 'Operations Head', 'Operations', 'Mumbai, India', 'Full-time', '8-10 years', 'Not Disclosed', 'Oversee all aspects of operational functions to ensure efficiency, quality, and cost-effectiveness. Manage supply chain and production.', 'Operations Management, Supply Chain, Lean Manufacturing, Leadership', 'Published')
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  department = EXCLUDED.department,
  location = EXCLUDED.location,
  type = EXCLUDED.type,
  experience_level = EXCLUDED.experience_level,
  salary_range = EXCLUDED.salary_range,
  description = EXCLUDED.description,
  requirements = EXCLUDED.requirements,
  status = EXCLUDED.status;


-- Seed default email templates
INSERT INTO public.email_templates (name, subject, body)
VALUES
  ('Job Application Received', 'Application Received: {{job_title}} at AcmeCorp', 'Hi {{candidate_name}},\n\nThank you for applying for the position of {{job_title}} at AcmeCorp. We have successfully received your application.\n\nOur team is currently reviewing your resume and credentials. We will update you shortly.\n\nBest regards,\nAcmeCorp Recruitment Team'),
  ('Resume Screened', 'ATS Screening Update: {{job_title}}', 'Hi {{candidate_name}},\n\nGood news! Your resume has been parsed and matches our requirements for {{job_title}} with an ATS score of {{ats_score}}%.\n\nWe have scheduled an automated assessment for you to proceed. Please log into the candidate portal to complete it.\n\nBest regards,\nAcmeCorp Recruitment Team'),
  ('Assessment Assigned', 'Assessment Assigned: {{job_title}}', 'Hi {{candidate_name}},\n\nPlease complete the online assessment assigned for the {{job_title}} role. The duration is {{duration_minutes}} minutes.\n\nGood luck!\n\nBest regards,\nAcmeCorp Recruitment Team'),
  ('Interview Scheduled', 'Interview Scheduled: {{job_title}}', 'Hi {{candidate_name}},\n\nYour {{interview_type}} interview has been scheduled for {{scheduled_at}}.\n\nMeeting link: {{meeting_link}}\n\nPlease be on time.\n\nBest regards,\nAcmeCorp Recruitment Team'),
  ('Offer Generated', 'Job Offer: {{job_title}} at AcmeCorp', 'Hi {{candidate_name}},\n\nWe are thrilled to offer you the position of {{job_title}} at AcmeCorp! Please review the attached terms in your candidate dashboard and sign electronically to accept.\n\nStart date: {{start_date}}\nSalary: {{salary}}\n\nBest regards,\nAcmeCorp Recruitment Team')
ON CONFLICT (name) DO NOTHING;

-- Seed initial settings (SMTP Enabled = False by default)
INSERT INTO public.settings (key, value)
VALUES
  ('smtp_config', '{"enabled": false, "host": "smtp.mailgun.org", "port": 587, "user": "", "password": "", "from_email": "recruitment@acmetech.com"}'::jsonb),
  ('platform_rules', '{"allow_external_emails": true, "corporate_email_only": false}'::jsonb)
ON CONFLICT (key) DO UPDATE SET
  value = EXCLUDED.value;

