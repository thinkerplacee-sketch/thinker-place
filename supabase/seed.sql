-- seed.sql
-- Seed default 16 jobs across all enterprise departments
INSERT INTO public.jobs (id, title, department, location, type, experience_level, salary_range, description, requirements, status)
VALUES
  ('a8b3d6c7-3b2d-4e5f-8a1b-9c2d3e4f5a6b', 'Senior Full Stack Engineer', 'Engineering', 'Bangalore, India', 'Full-time', 'Senior (5-8 years)', '₹22,00,000 - ₹32,00,000', 'Lead the development of core web applications using React 19, TypeScript, and Node.js. Build high-performance scalable microservices.', 'React, TypeScript, Node.js, PostgreSQL, Docker, AWS, GraphQL, Git', 'Published'),
  ('b9c4e7d8-4c3e-4f6e-9b2c-0d3e4f5a6b7c', 'Lead Product Manager - AI & HR Tech', 'Product', 'Remote (India)', 'Full-time', 'Senior (6-9 years)', '₹25,00,000 - ₹35,00,000', 'Drive the roadmap for our AI-powered recruitment intelligence engine. Work closely with AI researchers and engineering squads.', 'AI/ML Product Strategy, Jira, Agile/Scrum, User Discovery, B2B SaaS, Data Analytics', 'Published'),
  ('c0d5f8e9-5d4f-4e7f-0c3d-1e4f5a6b7c8d', 'Principal UI/UX Designer', 'Design', 'Mumbai, India', 'Full-time', 'Senior (5-7 years)', '₹18,00,000 - ₹26,00,000', 'Own the end-to-end design system and user experience for our enterprise candidate portal and recruiter analytics dashboards.', 'Figma, Design Systems, Prototyping, User Research, Micro-interactions, Accessibility', 'Published'),
  ('d1e6e9fa-6e5e-4f8e-1d4e-2f5a6b7c8d9e', 'Senior Data Scientist (LLM & NLP)', 'AI & Data Science', 'Bangalore, India', 'Full-time', 'Senior (4-7 years)', '₹24,00,000 - ₹36,00,000', 'Develop and fine-tune large language models for automated resume parsing, candidate scoring, and interview transcript analysis.', 'Python, PyTorch, LangChain, OpenAI API, NLP, HuggingFace, Vector Databases', 'Published'),
  ('e2f7f0fb-7f6e-4e9f-2e5f-3f6a7b8c9d0e', 'Principal DevOps & Cloud Architect', 'Engineering', 'Remote (India)', 'Full-time', 'Lead (8+ years)', '₹30,00,000 - ₹45,00,000', 'Design zero-downtime CI/CD deployment pipelines, manage Kubernetes clusters on AWS/GCP, and ensure SOC2 compliance.', 'AWS, Kubernetes, Terraform, Docker, GitHub Actions, Prometheus, Linux Administration', 'Published'),
  ('f3a8b1c2-1a2b-3c4d-5e6f-7a8b9c0d1e2f', 'Frontend Architect (React & Tailwind)', 'Engineering', 'Hyderabad, India', 'Full-time', 'Lead (7-10 years)', '₹28,00,000 - ₹38,00,000', 'Architect next-generation frontend applications with TanStack Router, React Query, and Tailwind CSS for maximum responsiveness.', 'React, TanStack, TypeScript, Vite, Tailwind CSS, Web Performance, State Management', 'Published'),
  ('0a1b2c3d-4e5f-6a7b-8c9d-0e1f2a3b4c5d', 'Backend Systems Engineer (Golang & Rust)', 'Engineering', 'Bangalore, India', 'Full-time', 'Mid-Senior (3-6 years)', '₹18,00,000 - ₹28,00,000', 'Build high-throughput, low-latency background processing engines for asynchronous video interview transcoding and real-time alerts.', 'Golang, Rust, gRPC, Kafka, Redis, PostgreSQL, Distributed Systems', 'Published'),
  ('1b2c3d4e-5f6a-7b8c-9d0e-1f2a3b4c5d6e', 'Enterprise Account Executive (SaaS Sales)', 'Sales', 'Gurugram, India', 'Full-time', 'Senior (5-8 years)', '₹20,00,000 - ₹30,00,000', 'Drive B2B sales cycles with Fortune 500 enterprises for our autonomous recruitment and hiring suite. Achieve quarterly ARR targets.', 'B2B SaaS Sales, Enterprise Solution Selling, Salesforce, Negotiation, Executive Presentations', 'Published'),
  ('2c3d4e5f-6a7b-8c9d-0e1f-2a3b4c5d6e7f', 'Product Marketing Manager', 'Marketing', 'Remote (India)', 'Full-time', 'Mid-Senior (4-6 years)', '₹16,00,000 - ₹24,00,000', 'Craft compelling positioning, launch campaigns, and sales enablement materials for AI-driven HR technology solutions.', 'Product Positioning, Content Strategy, SEO/SEM, Go-to-Market, Competitor Analysis', 'Published'),
  ('3d4e5f6a-7b8c-9d0e-1f2a-3b4c5d6e7f8a', 'Talent Acquisition Lead', 'Human Resources', 'Bangalore, India', 'Full-time', 'Senior (5-7 years)', '₹15,00,000 - ₹22,00,000', 'Lead technical sourcing and full-cycle recruiting for engineering and AI teams using our own proprietary AI recruitment platform.', 'Technical Sourcing, Candidate Experience, Employer Branding, ATS Management, Interviewing', 'Published'),
  ('4e5f6a7b-8c9d-0e1f-2a3b-4c5d6e7f8a9b', 'Security & Compliance Engineer (SOC2/GDPR)', 'Security', 'Remote (India)', 'Full-time', 'Senior (5+ years)', '₹22,00,000 - ₹32,00,000', 'Implement enterprise-grade security protocols, conduct vulnerability assessments, and oversee ISO 27001 and SOC2 certifications.', 'Cybersecurity, Penetration Testing, SOC2, GDPR, AWS Security, Identity Management (IAM)', 'Published'),
  ('5f6a7b8c-9d0e-1f2a-3b4c-5d6e7f8a9b0c', 'Customer Success Manager (Enterprise HR Tech)', 'Customer Success', 'Mumbai, India', 'Full-time', 'Mid (3-5 years)', '₹12,00,000 - ₹18,00,000', 'Partner with enterprise clients post-sale to drive platform onboarding, feature adoption, and maximize user retention.', 'Client Relationship Management, Onboarding, Customer Retention, Zendesk, HR Tech', 'Published'),
  ('6a7b8c9d-0e1f-2a3b-4c5d-6e7f8a9b0c1d', 'Junior React Developer', 'Engineering', 'Pune, India', 'Full-time', 'Associate (1-2 years)', '₹7,00,000 - ₹11,00,000', 'Develop interactive UI components, implement responsive layouts, and collaborate with senior engineers on client-side features.', 'React, JavaScript, HTML5/CSS3, Git, REST APIs, Tailwind CSS', 'Published'),
  ('7b8c9d0e-1f2a-3b4c-5d6e-7f8a9b0c1d2e', 'AI Engineering Intern', 'AI & Data Science', 'Bangalore, India', 'Internship', 'Entry Level (0-1 year)', '₹40,000 - ₹60,000 / month', 'Work alongside AI research scientists to benchmark LLM prompts, evaluate automated grading accuracy, and optimize vector search.', 'Python, Basic Machine Learning, SQL, Git, Problem Solving, Curiosity', 'Published'),
  ('8c9d0e1f-2a3b-4c5d-6e7f-8a9b0c1d2e3f', 'Lead QA & Test Automation Engineer', 'Quality Assurance', 'Chennai, India', 'Full-time', 'Senior (5-8 years)', '₹18,00,000 - ₹26,00,000', 'Build end-to-end test automation frameworks using Playwright and Cypress. Conduct rigorous load and security testing.', 'Playwright, Cypress, Selenium, TypeScript, CI/CD Integration, API Testing, Performance Testing', 'Published'),
  ('9d0e1f2a-3b4c-5d6e-7f8a-9b0c1d2e3f4a', 'Finance & Operations Lead', 'Finance', 'Bangalore, India', 'Full-time', 'Senior (6-9 years)', '₹18,00,000 - ₹25,00,000', 'Oversee financial planning, payroll operations, vendor management, and SaaS unit economics for a fast-growing HR tech scaleup.', 'Financial Modeling, SaaS Metrics, Payroll, Vendor Management, ERP Systems, Compliance', 'Published')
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

