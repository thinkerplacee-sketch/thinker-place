// src/services/localDatabase.ts

export const isPlaceholderMode = () => {
  if (typeof window !== "undefined") {
    const forced = localStorage.getItem("force_placeholder");
    if (forced === "true") return true;
    if (forced === "false") return false;
    
    // Auto-fallback if navigator reports offline
    if (navigator.onLine === false) {
      console.warn("Navigator reports offline. Activating Local Demo Mode.");
      localStorage.setItem("force_placeholder", "true");
      return true;
    }
  }

  const url = import.meta.env.VITE_SUPABASE_URL || "";
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
  return !url || url.includes("placeholder") || !key || key.includes("placeholder");
};

// Self-healing: Ping Supabase, switch to offline localDB fallback if unreachable, and restore if online
if (typeof window !== "undefined") {
  const checkSupabaseConnectivity = async () => {
    const url = import.meta.env.VITE_SUPABASE_URL;
    if (!url || url.includes("placeholder")) {
      return;
    }
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);
      
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
      const res = await fetch(`${url}/auth/v1/health`, {
        method: "GET",
        headers: { 
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`
        },
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      // If ping succeeds (even if unauthorized/bad request, it means server is reachable)
      if (res.ok || res.status < 500) {
        if (localStorage.getItem("force_placeholder") === "true") {
          localStorage.removeItem("force_placeholder");
          console.log("Supabase is reachable again! Switching back to Live Mode.");
          window.location.reload();
        }
      }
    } catch (e) {
      if (localStorage.getItem("force_placeholder") !== "true") {
        console.warn("Supabase is unreachable (offline or DNS issue). Falling back to Local Demo Database.", e);
        localStorage.setItem("force_placeholder", "true");
        window.location.reload();
      }
    }
  };
  
  checkSupabaseConnectivity();
}

// Seed Data definition
const initialJobs = [
  {
    id: "f3a8b1c2-1a2b-3c4d-5e6f-7a8b9c0d1e2f",
    title: "Frontend Architect (React & Tailwind)",
    department: "Engineering",
    location: "Hyderabad, India",
    type: "Full-time",
    experience_level: "Lead (7-10 years)",
    salary_range: "₹28,00,000 - ₹38,00,000",
    description: "Architect next-generation frontend applications with TanStack Router, React Query, and Tailwind CSS for maximum responsiveness.",
    requirements: "React, TanStack, TypeScript, Vite, Tailwind CSS, Web Performance, State Management",
    status: "Published",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "a8b3d6c7-3b2d-4e5f-8a1b-9c2d3e4f5a6b",
    title: "Senior Full Stack Engineer",
    department: "Engineering",
    location: "Bangalore, India",
    type: "Full-time",
    experience_level: "Senior (5-8 years)",
    salary_range: "₹22,00,000 - ₹32,00,000",
    description: "Lead the development of core web applications using React 19, TypeScript, and Node.js. Build high-performance scalable microservices.",
    requirements: "React, TypeScript, Node.js, PostgreSQL, Docker, AWS, GraphQL, Git",
    status: "Published",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "b9c4e7d8-4c3e-4f6e-9b2c-0d3e4f5a6b7c",
    title: "Lead Product Manager - AI & HR Tech",
    department: "Product",
    location: "Remote (India)",
    type: "Full-time",
    experience_level: "Senior (6-9 years)",
    salary_range: "₹25,00,000 - ₹35,00,000",
    description: "Drive the roadmap for our AI-powered recruitment intelligence engine. Work closely with AI researchers and engineering squads.",
    requirements: "AI/ML Product Strategy, Jira, Agile/Scrum, User Discovery, B2B SaaS, Data Analytics",
    status: "Published",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "c0d5f8e9-5d4f-4e7f-0c3d-1e4f5a6b7c8d",
    title: "Principal UI/UX Designer",
    department: "Design",
    location: "Mumbai, India",
    type: "Full-time",
    experience_level: "Senior (5-7 years)",
    salary_range: "₹18,00,000 - ₹26,00,000",
    description: "Own the end-to-end design system and user experience for our enterprise candidate portal and recruiter analytics dashboards.",
    requirements: "Figma, Design Systems, Prototyping, User Research, Micro-interactions, Accessibility",
    status: "Published",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "d1e6e9fa-6e5e-4f8e-1d4e-2f5a6b7c8d9e",
    title: "Senior Data Scientist (LLM & NLP)",
    department: "AI & Data Science",
    location: "Bangalore, India",
    type: "Full-time",
    experience_level: "Senior (4-7 years)",
    salary_range: "₹24,00,000 - ₹36,00,000",
    description: "Develop and fine-tune large language models for automated resume parsing, candidate scoring, and interview transcript analysis.",
    requirements: "Python, PyTorch, LangChain, OpenAI API, NLP, HuggingFace, Vector Databases",
    status: "Published",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "e2f7f0fb-7f6e-4e9f-2e5f-3f6a7b8c9d0e",
    title: "Principal DevOps & Cloud Architect",
    department: "Engineering",
    location: "Remote (India)",
    type: "Full-time",
    experience_level: "Lead (8+ years)",
    salary_range: "₹30,00,000 - ₹45,00,000",
    description: "Design zero-downtime CI/CD deployment pipelines, manage Kubernetes clusters on AWS/GCP, and ensure SOC2 compliance.",
    requirements: "AWS, Kubernetes, Terraform, Docker, GitHub Actions, Prometheus, Linux Administration",
    status: "Published",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "0a1b2c3d-4e5f-6a7b-8c9d-0e1f2a3b4c5d",
    title: "Backend Systems Engineer (Golang & Rust)",
    department: "Engineering",
    location: "Bangalore, India",
    type: "Full-time",
    experience_level: "Mid-Senior (3-6 years)",
    salary_range: "₹18,00,000 - ₹28,00,000",
    description: "Build high-throughput, low-latency background processing engines for asynchronous video interview transcoding and real-time alerts.",
    requirements: "Golang, Rust, gRPC, Kafka, Redis, PostgreSQL, Distributed Systems",
    status: "Published",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "3d-model-video-designer",
    title: "3D Model & Video Designer",
    department: "Design",
    location: "Andheri E, Mumbai",
    type: "Full-time",
    experience_level: "5-8 years",
    salary_range: null,
    description: "We are seeking a talented and detail-oriented 3D Model & Video Designer to create high-quality 3D models and engaging video content using tools like Blender and Illustrator.",
    requirements: "Blender, Illustrator, Animation, Design, Multimedia, 3D modeling, video production, visual storytelling",
    status: "Published",
    created_at: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
  },
  {
    id: "digital-marketing-manager",
    title: "Digital Marketing Manager",
    department: "Marketing",
    location: "Andheri E, Mumbai",
    type: "Full-time",
    experience_level: "5-10 years",
    salary_range: null,
    description: "We are seeking a highly skilled and creative Digital Marketing Manager to develop, implement, and manage marketing campaigns.",
    requirements: "SEO, Google Ads, Meta Ads, digital analytics, marketing automation tools, Google Analytics, CRM platforms",
    status: "Published",
    created_at: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
  },
  {
    id: "e-commerce-executive",
    title: "E-commerce Executive",
    department: "E-commerce",
    location: "Mumbai, India",
    type: "Full-time",
    experience_level: "3-5 years",
    salary_range: null,
    description: "Supporting the E-commerce Head in the execution of online sales strategies and operations.",
    requirements: "E-commerce platforms, Microsoft Office, detail-oriented, organizational skills, customer service",
    status: "Published",
    created_at: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
  },
  {
    id: "online-sales-marketing-manager",
    title: "Online Sales & Marketing Manager",
    department: "E-commerce & Digital",
    location: "Mumbai, India",
    type: "Full-time",
    experience_level: "8-12 years",
    salary_range: null,
    description: "Lead digital sales channels, D2C marketing, and institutional e-commerce strategies.",
    requirements: "Sales Strategy, Digital Marketing, E-commerce Operations, Team Leadership, Brand Management",
    status: "Published",
    created_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
  },
  {
    id: "hr-head",
    title: "HR Head",
    department: "HR",
    location: "Mumbai, India",
    type: "Full-time",
    experience_level: "8-10 years",
    salary_range: null,
    description: "As the HR Head at Thinkerplace, you will be the key driver in creating a positive and productive work environment that supports the company's overall business objectives. This leadership role involves overseeing all aspects of human resources, including talent acquisition, employee relations, performance management, training, and development. Key Responsibilities include talent acquisition, employee relations, performance management, training and development, HR policies and procedures, employee engagement, compensation and benefits, HR metrics and reporting, succession planning, diversity and inclusion, and legal compliance.",
    requirements: "Bachelor's degree in Human Resources, Business Administration, or a related field, Master's degree or HR certification, Strategic thinking, Exceptional problem-solving and decision-making abilities, Strong leadership and team management skills, Strong interpersonal and communication skills, In-depth knowledge of HR best practices, employment laws, and regulations",
    status: "Published",
    created_at: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
  },
  {
    id: "institutional-sales-lead",
    title: "Institutional Sales Lead",
    department: "Sales",
    location: "Andheri E, Mumbai",
    type: "Full-time",
    experience_level: "8-12 years",
    salary_range: null,
    description: "We are seeking an experienced and driven Institutional Sales Lead to spearhead Thinkerplace’s B2B sales efforts, focusing on educational institutions, corporate partnerships, and bulk sales. The ideal candidate will have a strong background in institutional sales, excellent negotiation skills, and a passion for expanding access to STEM education. Key Responsibilities include developing and executing a comprehensive institutional sales strategy, identifying and engaging with schools and corporate organizations for bulk sales opportunities, building and maintaining relationships with key decision-makers, preparing and delivering compelling sales presentations and proposals, negotiating contracts and closing deals, collaborating with the marketing and product teams, tracking sales performance metrics, and staying updated on industry trends.",
    requirements: "Bachelor’s/Master’s degree in Business, Sales, Marketing, or a related field, 8-12 years of experience in institutional sales, proven track record of achieving and exceeding sales targets, strong relationship-building and networking skills, excellent communication, negotiation, and presentation skills, ability to work independently and manage multiple accounts efficiently",
    status: "Published",
    created_at: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
  },
  {
    id: "international-sales-lead",
    title: "International Sales Lead",
    department: "Sales",
    location: "Mumbai, India",
    type: "Full-time",
    experience_level: "5-12 years",
    salary_range: null,
    description: "We are seeking a dynamic and results-driven International Sales Representative to join our growing team. The ideal candidate will have a passion for educational products and a proven track record in international sales. You will be responsible for driving sales growth, building and maintaining strong customer relationships, and expanding our market presence globally. Key Responsibilities include Sales Strategy and Planning, Market Research and Analysis, Customer Relationship Management, Sales Execution, Collaboration and Communication, and Reporting and Documentation.",
    requirements: "Bachelor’s degree in Business, Marketing, International Relations, Strong understanding of international sales processes, Excellent communication, negotiation, and presentation skills, Proficiency in CRM software, Microsoft Office Suite, Ability to work independently, Multilingual abilities, Results-oriented, Strong organizational and time-management skills",
    status: "Published",
    created_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
  },
  {
    id: "marketing-lead",
    title: "Marketing Lead",
    department: "Marketing",
    location: "Mumbai, India",
    type: "Full-time",
    experience_level: "6-8 years",
    salary_range: null,
    description: "As the Marketing Lead for Thinkerplace, you will be responsible for developing and executing comprehensive marketing strategies to promote our brand and drive sales for our range of toys. This leadership role involves overseeing all aspects of marketing, including market research, product positioning, advertising, promotions, public relations, and new product development. Key responsibilities include developing and implementing marketing strategies, brand management, product marketing, new product development, digital marketing, advertising and promotion, public relations, and team leadership.",
    requirements: "Marketing, Business Administration, Leadership Skills, Strategic Thinking, Product Marketing, Digital Marketing, Brand Management, Communication, Interpersonal Skills, Analytical Skills, Innovative Thinking, Social Media, Email Marketing, SEO, SEM, Online Advertising",
    status: "Published",
    created_at: new Date(Date.now() - 3600000 * 24 * 1).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 1).toISOString(),
  },
  {
    id: "mis-head",
    title: "MIS Head",
    department: "Information Technology",
    location: "Mumbai, India",
    type: "Full-time",
    experience_level: "6-10 years",
    salary_range: null,
    description: "As the MIS Head at Thinkerplace, you will lead the Management Information Systems function, ensuring the effective implementation and management of information systems to support business processes and decision-making. This role involves overseeing the development, maintenance, and optimization of information systems, databases, and reporting tools. The ideal candidate will have a strong background in information systems management, excellent analytical skills, and the ability to align MIS strategies with business objectives. Key Responsibilities include System Development and Implementation, Database Management, Reporting and Analytics, Business Intelligence, Data Security and Privacy, System Integration, User Training and Support, and Continuous Improvement.",
    requirements: "Information Technology, Computer Science, Database Management Systems, Reporting Tools, Business Intelligence, Data Security, Strategic Thinking, Analytical Skills, Problem-Solving Skills, Communication, Interpersonal Skills",
    status: "Published",
    created_at: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
  },
  {
    id: "modern-trade-executive",
    title: "Modern Trade Executive",
    department: "Sales",
    location: "Mumbai, India",
    type: "Full-time",
    experience_level: "5-8 years",
    salary_range: null,
    description: "As a Modern Trade Executive at Thinkerplace, you will play a crucial role in supporting the CEO in the implementation of sales strategies, managing relationships with key modern trade partners, and ensuring the successful placement of Thinkerplace products in modern trade outlets. This role requires a dynamic individual with a keen understanding of modern trade dynamics, strong communication skills, and the ability to drive sales in a competitive market. Key Responsibilities include sales support, account management, product placement and merchandising, promotions and campaigns, market analysis, sales reporting, negotiation and contract management, and collaboration with internal teams.",
    requirements: "Bachelor's degree in Business, Marketing, or a related field, Proven experience in sales or account management, Strong understanding of the toy industry and consumer products, Excellent communication and negotiation skills, Results-oriented, Strong organizational and time management skills, Ability to build and maintain positive relationships, Analytical mindset, Proficiency in Microsoft Office and sales reporting tools",
    status: "Published",
    created_at: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
  },
  {
    id: "modern-trade-institutional-sales-head",
    title: "Modern Trade & Institutional Sales Head",
    department: "Sales",
    location: "Mumbai, India",
    type: "Full-time",
    experience_level: "Proven experience in sales leadership roles",
    salary_range: null,
    description: "As the Modern Trade & Institutional Sales Head for Thinkerplace, you will lead the sales team in driving revenue growth through strategic planning and execution of sales initiatives in modern trade and institutional channels. This role involves developing and maintaining relationships with key stakeholders, overseeing sales activities, and ensuring the successful placement of Thinkerplace products in modern trade outlets and institutional settings. Key Responsibilities include developing and implementing sales strategies, modern trade channel management, institutional sales, sales team leadership, relationship building, sales analytics, contract negotiation, and market expansion.",
    requirements: "Sales leadership, Toy industry experience, Consumer products sales, Negotiation skills, Communication skills, Interpersonal skills, Team leadership, Market research, Product placement, Sales analytics, Contract negotiation, MBA, Bachelor's degree in Business or Marketing",
    status: "Published",
    created_at: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
  },
  {
    id: "online-sales-marketing-manager",
    title: "Online Sales & Marketing Manager",
    department: "E-commerce",
    location: "Mumbai, India",
    type: "Full-time",
    experience_level: "8-12 years",
    salary_range: null,
    description: "We are looking for a dynamic and results-driven Online Sales & Marketing Manager to lead and execute digital sales strategies. This role requires expertise in online sales, digital marketing, and performance analytics to drive revenue growth and brand awareness. Key Responsibilities include developing and implementing online sales strategies, managing and optimizing e-commerce platforms, planning and executing digital marketing campaigns, monitoring and analyzing online sales metrics, collaborating with product and design teams, driving customer engagement, identifying new market opportunities, managing advertising budgets, and keeping up-to-date with industry trends.",
    requirements: "Marketing, Business, SEO, Google Ads, Meta Ads, digital marketing tools, e-commerce platforms, Google Analytics, performance tracking tools, communication, negotiation, creativity, EdTech, STEM learning",
    status: "Published",
    created_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
  },
  {
    id: "operations-executive",
    title: "Operations Executive",
    department: "Operations",
    location: "Mumbai, India",
    type: "Full-time",
    experience_level: "Proven experience in an operations or supply chain role",
    salary_range: null,
    description: "As an Operations Executive at Thinkerplace, you will play a crucial role in supporting the day-to-day operations of the company, ensuring efficiency, quality, and timely delivery of products. This role requires a detail-oriented individual with strong organizational skills, a proactive approach, and the ability to work collaboratively with cross-functional teams. The key responsibilities include supply chain coordination, production support, inventory control, logistics coordination, quality assurance support, process improvement, team collaboration, and data analysis and reporting.",
    requirements: "Operations Management, Supply Chain Management, Microsoft Office, data analysis tools, detail-oriented, organizational, multitasking, communication, problem-solving, analytical, collaborative team player",
    status: "Published",
    created_at: new Date(Date.now() - 3600000 * 24 * 1).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 1).toISOString(),
  },
  {
    id: "operations-head",
    title: "Operations Head",
    department: "Operations",
    location: "Mumbai, India",
    type: "Full-time",
    experience_level: "8-10 years",
    salary_range: null,
    description: "As the Operations Head at Thinkerplace, you will be responsible for overseeing all aspects of the company's operational functions to ensure efficiency, quality, and cost-effectiveness. This leadership role involves managing supply chain, production, inventory, and logistics to meet customer demands and support the overall business strategy. The ideal candidate will have a strong background in operations management, excellent problem-solving skills, and the ability to drive continuous improvement. Key Responsibilities include Strategic Planning, Supply Chain Management, Production Management, Inventory Control, Quality Control, Logistics and Distribution, Cost Management, Process Improvement, Team Leadership, Health and Safety Compliance, and Sustainability Initiatives.",
    requirements: "Operations Management, Supply Chain Management, Strategic thinking, Problem-solving, Decision-making, Analytical skills, Quantitative skills, Technology proficiency, Leadership, Team management, Bachelor's degree in Operations Management or related field, Master's degree or relevant certifications",
    status: "Published",
    created_at: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
  }
];

const initialProfiles = [
  {
    id: "admin-user-id",
    name: "System Admin",
    email: "thinkerplacee@gmail.com",
    role: "admin",
    created_at: new Date().toISOString(),
  },
  {
    id: "candidate-user-id",
    name: "Vaishnavi Dattatray Shinde",
    email: "vaishnavids09@gmail.com",
    role: "candidate",
    current_title: "Security & Compliance Engineer",
    current_company: "Acme Corp",
    total_experience: "4 years",
    location: "Mumbai, India",
    summary: "Experienced Engineer specializing in security compliance, React, TypeScript, and modern web architectures.",
    skills_list: ["React", "TypeScript", "Problem Solving", "SOC2", "GDPR", "Node.js"],
    languages_list: ["English", "Hindi", "Marathi"],
    experience_history: [
      { role: "Security & Compliance Engineer", org: "Acme Corp", period: "2022 - Present" },
      { role: "Frontend Developer", org: "TechSolutions India", period: "2020 - 2022" }
    ],
    education_history: [
      { degree: "B.Tech in Computer Science", institution: "Mumbai University", year: "2020" }
    ],
    created_at: new Date().toISOString(),
  }
];

const initialApplications: any[] = [
  {
    id: "app-priya-1",
    candidate_id: "candidate-user-id",
    job_id: "f3a8b1c2-1a2b-3c4d-5e6f-7a8b9c0d1e2f",
    status: "Interview",
    applied_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    candidate_name: "Vaishnavi Dattatray Shinde",
    full_name: "Vaishnavi Dattatray Shinde",
    name: "Vaishnavi Dattatray Shinde",
    email: "vaishnavids09@gmail.com",
    resume_text: "Experienced Frontend Architect with 8+ years building enterprise React, TypeScript, Vite, and Tailwind CSS web applications."
  }
];

const initialSettings = {
  id: "settings-id",
  company_name: "Thinker Place",
  logo_url: "",
  whatsapp_api_key: "dummy-wa-token",
  whatsapp_phone_id: "dummy-wa-phone-id",
  openai_api_key: "dummy-openai-key",
  openai_model: "gpt-4o",
  email_smtp_host: "smtp.gmail.com",
  email_smtp_port: 587,
  email_smtp_user: "alerts@thinkerplace.com",
  email_smtp_pass: "dummy-pass",
};

const initialAssessments: any[] = [];

const initialInterviews: any[] = [
  {
    id: "iv-priya-test",
    application_id: "app-priya-1",
    candidate_id: "candidate-user-id",
    candidate_name: "Vaishnavi Dattatray Shinde",
    candidateName: "Vaishnavi Dattatray Shinde",
    job_id: "f3a8b1c2-1a2b-3c4d-5e6f-7a8b9c0d1e2f",
    job_title: "Frontend Architect (React & Tailwind)",
    jobTitle: "Frontend Architect (React & Tailwind)",
    department: "Engineering",
    experience_level: "Lead (7-10 years)",
    type: "Technical",
    status: "Scheduled",
    scheduled_at: new Date(Date.now() + 3600000 * 2).toISOString(),
    meeting_link: "/interview/iv-priya-test",
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 24).toISOString()
  }
];

const initialNotifications = [
  {
    id: "notif-1",
    profile_id: "admin-user-id",
    title: "System Seeding",
    content: "Thinker Place Job Openings seeded successfully.",
    read: false,
    created_at: new Date().toISOString(),
  }
];

// Database operations class
class LocalStore {
  initTable(key: string, initialData: any) {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify(initialData));
    }
  }

  constructor() {
    // Only initialize tables if window is defined (browser environment)
    if (typeof window !== "undefined") {
      // Self-healing: Reset local storage tables if old demo data is detected or missing candidates
      // Self-healing session migration: Replace any outdated Priya Sharma sessions in localStorage
      ["thinker_place_candidate_active_session", "thinker_place_active_session", "thinker_place_mock_users"].forEach(key => {
        const item = localStorage.getItem(key);
        if (item && (item.includes("Priya Sharma") || item.includes("Rishika Gupta") || item.includes("Rishika"))) {
          const updated = item.replace(/Priya Sharma/g, "Vaishnavi Dattatray Shinde").replace(/Rishika Gupta/g, "Vaishnavi Dattatray Shinde").replace(/Rishika/g, "Vaishnavi").replace(/priya@example.com/g, "vaishnavids09@gmail.com").replace(/priya\.sharma\.google@gmail\.com/g, "vaishnavids09@gmail.com");
          localStorage.setItem(key, updated);
        }
      });

      const currentJobsInStorage = JSON.parse(localStorage.getItem("thinker_place_jobs") || "[]");
      const currentAppsInStorage = JSON.parse(localStorage.getItem("thinker_place_applications") || "[]");
      const currentInterviewsInStorage = JSON.parse(localStorage.getItem("thinker_place_interviews") || "[]");
      const hasDemoJob = currentJobsInStorage.some((j: any) => j.id === "full-stack-developer" || j.id === "ui-ux-designer" || j.id === "ml-engineer" || j.title?.includes("Software Engineer"));
      const needsAppUpgrade = currentAppsInStorage.length === 0 || currentAppsInStorage.some((a: any) => a.candidate_name === "Priya Sharma" || a.candidate_name === "Rishika Gupta" || a.job_id === "online-sales-marketing-manager");
      const hasInvalidJobsInApps = currentAppsInStorage.some((a: any) => !initialJobs.some(j => j.id === a.job_id));
      const hasOldDemoPriya = currentInterviewsInStorage.some((iv: any) => iv.candidate_name === "Priya Sharma" || iv.candidate_name === "Rishika Gupta" || iv.job_title === "Online Sales & Marketing Manager" || iv.job_id === "online-sales-marketing-manager");
      
      if (hasDemoJob || currentJobsInStorage.length === 0 || currentJobsInStorage.length !== initialJobs.length || needsAppUpgrade || hasInvalidJobsInApps || hasOldDemoPriya) {
        console.log("Resetting local database to apply updated Thinker Place jobs and candidate applications.");
        localStorage.removeItem("thinker_place_jobs");
        localStorage.removeItem("thinker_place_profiles");
        localStorage.removeItem("thinker_place_applications");
        localStorage.removeItem("thinker_place_assessments");
        localStorage.removeItem("thinker_place_interviews");
        localStorage.removeItem("thinker_place_notifications");
      }

      this.initTable("thinker_place_jobs", initialJobs);
      this.initTable("thinker_place_profiles", initialProfiles);
      this.initTable("thinker_place_applications", initialApplications);
      this.initTable("thinker_place_settings", initialSettings);
      this.initTable("thinker_place_assessments", initialAssessments);
      this.initTable("thinker_place_interviews", initialInterviews);
      this.initTable("thinker_place_notifications", initialNotifications);
      this.initTable("thinker_place_submissions", []);
      this.initTable("thinker_place_offers", []);
      this.initTable("thinker_place_events", []);
      this.initTable("thinker_place_audit_logs", []);
      this.initTable("thinker_place_question_evaluations", []);
      this.initTable("thinker_place_promotion_history", []);
      this.initTable("thinker_place_resumes", []);
      this.initTable("thinker_place_resume_ai_analyses", []);

      // Migrate existing local database storage if old state exists
      try {
        const oldApps = JSON.parse(localStorage.getItem("thinker_place_applications") || "[]");
        const app1 = oldApps.find((a: any) => a.id === "app-1");
        if (app1 && app1.status === "Applied") {
          app1.status = "Interview";
          localStorage.setItem("thinker_place_applications", JSON.stringify(oldApps));
        }
        
        const oldIvs = JSON.parse(localStorage.getItem("thinker_place_interviews") || "[]");
        const iv1 = oldIvs.find((i: any) => i.id === "iv-1");
        if (iv1 && iv1.status === "Scheduled") {
          iv1.status = "Completed";
          iv1.score = 88;
          iv1.feedback = "Exceptional system design and problem solving skills. Recommended for hire.";
          iv1.recommendation = "Shortlist / Strong Hire";
          localStorage.setItem("thinker_place_interviews", JSON.stringify(oldIvs));
        }
      } catch (e) {
        console.warn("Storage migration failed:", e);
      }
      
      const defaultAdmin = {
        id: "admin-user-id",
        email: "thinkerplacee@gmail.com",
        password: "thinkerplace@admin",
        name: "System Admin",
        role: "admin",
        created_at: new Date().toISOString()
      };
      
      this.initTable("thinker_place_mock_users", [defaultAdmin]);

      // Force inject admin if mock users exists but admin is missing
      const existingMockUsers = JSON.parse(localStorage.getItem("thinker_place_mock_users") || "[]");
      if (!existingMockUsers.some((u: any) => u.email === "thinkerplacee@gmail.com")) {
        existingMockUsers.push(defaultAdmin);
        localStorage.setItem("thinker_place_mock_users", JSON.stringify(existingMockUsers));
      }
    }
  }

  getTable(key: string): any[] {
    if (typeof window === "undefined") return [];
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  saveTable(key: string, data: any[]) {
    if (typeof window === "undefined") return;
    localStorage.setItem(key, JSON.stringify(data));
  }

  getSingle(key: string): any {
    if (typeof window === "undefined") return null;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  saveSingle(key: string, data: any) {
    if (typeof window === "undefined") return;
    localStorage.setItem(key, JSON.stringify(data));
  }
}

export const localDB = new LocalStore();
