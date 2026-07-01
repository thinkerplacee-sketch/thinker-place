
export interface CandidateApplication {
  id: string;
  role: string;
  company: string;
  location: string;
  status: 'Applied' | 'Interviewing' | 'Assessment Pending' | 'Completed' | 'Rejected';
  appliedDate: string;
  progress: number;
  nextAction: string;
  nextActionDate: string;
  type: string;
  salary?: string;
  resumeUrl?: string;
  resumeName?: string;
  score?: number;
  history: {
    event: string;
    date: string;
    desc: string;
  }[];
}

export interface CandidateAssessment {
  id: number;
  title: string;
  company: string;
  duration: string;
  status: 'Pending' | 'Completed';
  dueDate: string;
  type: 'System Design' | 'Coding';
  description: string;
  score?: string;
  savedCode?: string;
  feedback?: string;
}

export interface CandidateInterview {
  id: number;
  role: string;
  company: string;
  type: string;
  date: string;
  time: string;
  status: 'Upcoming' | 'Completed' | 'Scheduled' | 'Feedback Logged';
  interviewer: string;
  aiScore?: {
    clarity: number;
    design: number;
    technical: number;
    overall: number;
    summary: string;
  };
}

export interface CandidateDocument {
  id: string;
  name: string;
  type: 'Resume' | 'Cover Letter' | 'Certificate' | 'Portfolio';
  size: string;
  uploadedAt: string;
  tags: string[];
}

export interface CandidateNotification {
  id: string;
  title: string;
  message: string;
  category: 'interview' | 'assessment' | 'application' | 'system';
  timestamp: string;
  read: boolean;
}

export interface CandidateProfile {
  name: string;
  headline: string;
  bio: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  skills: string[];
  experience: {
    id: string;
    company: string;
    role: string;
    period: string;
    description: string;
  }[];
  education: {
    id: string;
    school: string;
    degree: string;
    period: string;
  }[];
}

// Initial Data seeds
const INITIAL_APPLICATIONS: CandidateApplication[] = [
  {
    id: 'app-1',
    role: 'Senior System Engineer',
    company: 'Thinker Place',
    location: 'Remote',
    status: 'Interviewing',
    appliedDate: 'May 28, 2026',
    progress: 60,
    nextAction: 'Technical Interview',
    nextActionDate: 'Today, 2:00 PM',
    type: 'Full-time',
    salary: '$145,000 / yr',
    resumeName: 'abdulmalik_system_engineer_cv.pdf',
    score: 88,
    history: [
      { event: 'Application Submitted', date: 'May 28, 2026', desc: 'Pre-screening score of 88/100 verified' },
      { event: 'Screening Passed', date: 'May 30, 2026', desc: 'CV match verified at 94% compatibility' },
      { event: 'Technical Interview Scheduled', date: 'June 01, 2026', desc: 'Assigned interview with VP Sarah Jenks' }
    ]
  },
  {
    id: 'app-2',
    role: 'Lead Automation Architect',
    company: 'Thinker Place Ecosystem',
    location: 'New York, CA',
    status: 'Assessment Pending',
    appliedDate: 'June 02, 2026',
    progress: 30,
    nextAction: 'Take Coding Test',
    nextActionDate: 'Due in 2 days',
    type: 'Full-time',
    salary: '$160,000 / yr',
    resumeName: 'abdulmalik_system_engineer_cv.pdf',
    score: 79,
    history: [
      { event: 'Application Submitted', date: 'June 02, 2026', desc: 'Pre-screening score of 79/100 verified' },
      { event: 'Evaluation Pending', date: 'June 03, 2026', desc: 'Awaiting completion of technical design assessment' }
    ]
  },
  {
    id: 'app-3',
    role: 'Cloud Infrastructure Engineer',
    company: 'Thinker Place Labs',
    location: 'Remote',
    status: 'Applied',
    appliedDate: 'June 05, 2026',
    progress: 10,
    nextAction: 'Under Review',
    nextActionDate: 'Awaiting recruitment vetting',
    type: 'Contract',
    salary: '$95 / hr',
    resumeName: 'abdulmalik_system_engineer_cv.pdf',
    score: 92,
    history: [
      { event: 'Application Submitted', date: 'June 05, 2026', desc: 'Pre-screening score of 92/100 verified by resume matcher' }
    ]
  }
];

const INITIAL_ASSESSMENTS: CandidateAssessment[] = [
  {
    id: 1,
    title: 'Advanced System Architecture Design',
    company: 'Thinker Place',
    duration: '2 Hours',
    status: 'Pending',
    dueDate: 'June 15, 2026',
    type: 'System Design',
    description: 'Design a highly available distributed cache system to handle 10M+ concurrent users. Specify key-value eviction architectures, consistency models, and fault-tolerance mechanics.'
  },
  {
    id: 2,
    title: 'Algorithms & Data Structures Challenge',
    company: 'Thinker Place Ecosystem',
    duration: '90 Mins',
    status: 'Completed',
    dueDate: 'June 04, 2026',
    score: '92%',
    type: 'Coding',
    description: 'Solve 3 algorithmic challenges focused on dynamic programming, graph traversal, and sliding window string optimization.',
    savedCode: 'function solveLRUCache(capacity) {\n  this.capacity = capacity;\n  this.cache = new Map();\n  // Complete solution passed 15/15 test cases.\n}',
    feedback: 'Excellent utilization of doubly linked lists paired with hash map layout'
  }
];

const INITIAL_INTERVIEWS: CandidateInterview[] = [
  {
    id: 1,
    role: 'Senior System Engineer',
    company: 'Thinker Place',
    type: 'Automated Voice Screening',
    date: 'Today, June 08, 2026',
    time: '2:00 PM - 3:00 PM EST',
    status: 'Upcoming',
    interviewer: 'Arun Patel'
  },
  {
    id: 2,
    role: 'Lead Automation Architect',
    company: 'Thinker Place Ecosystem',
    type: 'Technical Challenge Vetting',
    date: 'June 12, 2026',
    time: '11:00 AM - 12:30 PM EST',
    status: 'Scheduled',
    interviewer: 'Sarah Jenks (VP of Engineering)'
  }
];

const INITIAL_DOCUMENTS: CandidateDocument[] = [
  {
    id: 'doc-1',
    name: 'abdulmalik_system_engineer_cv.pdf',
    type: 'Resume',
    size: '1.4 MB',
    uploadedAt: 'June 01, 2026',
    tags: ['Active', 'Primary CV']
  },
  {
    id: 'doc-2',
    name: 'thinker_place_cover_letter.pdf',
    type: 'Cover Letter',
    size: '850 KB',
    uploadedAt: 'June 02, 2026',
    tags: ['Thinker Place Only']
  },
  {
    id: 'doc-3',
    name: 'aws_solutions_architect_cert.pdf',
    type: 'Certificate',
    size: '2.1 MB',
    uploadedAt: 'May 30, 2026',
    tags: ['Cloud', 'Credentials']
  }
];

const INITIAL_NOTIFICATIONS: CandidateNotification[] = [
  {
    id: 'notif-1',
    title: 'Your Match Score is ready',
    message: 'Awesome! Your AWS Solutions Architect resume scored a stellar 94% compatibility against the Cloud Infrastructure Engineer position.',
    category: 'system',
    timestamp: '2 hours ago',
    read: false
  },
  {
    id: 'notif-2',
    title: 'New coding challenge assigned',
    message: 'Thinker Place Ecosystem assigned "Algorithms & Data Structures Challenge" to your portal. Complete before June 15th.',
    category: 'assessment',
    timestamp: '1 day ago',
    read: false
  },
  {
    id: 'notif-3',
    title: 'Technical Panel Interview Scheduled',
    message: 'Your meeting with VP of Engineering Sarah Jenks is officially scheduled for June 12th.',
    category: 'interview',
    timestamp: 'Oct 20, 2026',
    read: true
  }
];

const INITIAL_PROFILE: CandidateProfile = {
  name: 'Abdul Malik Waheed',
  headline: 'Senior Distributed Lead & Cloud Architect / STEM Enthusiast',
  bio: 'Energetic system practitioner with 6+ years building enterprise orchestration clusters, fault-tolerant DB engines, and advanced automated workflow runtimes. Specializing in high-performance Web / TS / React ecosystems and scalable microservices.',
  email: 'abdulmalikwaheed07@gmail.com',
  phone: '+1 (555) 723-9182',
  location: 'Remote, US / GMT-5',
  linkedin: 'https://linkedin.com/in/abdulmalikwaheed',
  github: 'https://github.com/abdulmalik',
  website: 'https://abdulmalik.dev',
  skills: ['React 18', 'TypeScript', 'Node.js', 'Kubernetes', 'GoLang', 'PostgreSQL', 'Docker', 'Redis', 'AWS Solutions Architect', 'Distributed Systems'],
  experience: [
    {
      id: 'exp-1',
      company: 'TechFlow Systems',
      role: 'Lead Cloud Infrastructure Architect',
      period: '2023 - Present',
      description: 'Superheaded transition of standard C++ databases into modular secure cloud containers, boosting network telemetry performance by 40%. Implemented custom automatic failover routing in Node.'
    },
    {
      id: 'exp-2',
      company: 'Global Software Labs',
      role: 'Full-Stack Software Engineer',
      period: '2021 - 2023',
      description: 'Designed internal CRM portals and streaming dashboards using React/Express. Optimized database index performance, lowering daily read overhead by 22%.'
    }
  ],
  education: [
    {
      id: 'edu-1',
      school: 'Global Technical Institute',
      degree: 'B.Sc. Software Engineering with Honors',
      period: '2017 - 2021'
    }
  ]
};

// State Managers loading from localStorage with fallback initialization
export const candidateStorage = {
  getApplications: (): CandidateApplication[] => {
    const list = localStorage.getItem('mockApplicationsList');
    if (!list) {
      localStorage.setItem('mockApplicationsList', JSON.stringify(INITIAL_APPLICATIONS));
      return INITIAL_APPLICATIONS;
    }
    return JSON.parse(list);
  },
  
  saveApplications: (apps: CandidateApplication[]) => {
    localStorage.setItem('mockApplicationsList', JSON.stringify(apps));
    // Trigger window storage change event for local tab reactive consistency
    window.dispatchEvent(new Event('storage'));
  },

  getAssessments: (): CandidateAssessment[] => {
    const list = localStorage.getItem('mockAssessmentsList');
    if (!list) {
      localStorage.setItem('mockAssessmentsList', JSON.stringify(INITIAL_ASSESSMENTS));
      return INITIAL_ASSESSMENTS;
    }
    return JSON.parse(list);
  },

  saveAssessments: (challenges: CandidateAssessment[]) => {
    localStorage.setItem('mockAssessmentsList', JSON.stringify(challenges));
    window.dispatchEvent(new Event('storage'));
  },

  getInterviews: (): CandidateInterview[] => {
    const list = localStorage.getItem('mockInterviewsList');
    if (!list) {
      localStorage.setItem('mockInterviewsList', JSON.stringify(INITIAL_INTERVIEWS));
      return INITIAL_INTERVIEWS;
    }
    return JSON.parse(list);
  },

  saveInterviews: (interviews: CandidateInterview[]) => {
    localStorage.setItem('mockInterviewsList', JSON.stringify(interviews));
    window.dispatchEvent(new Event('storage'));
  },

  getDocuments: (): CandidateDocument[] => {
    const list = localStorage.getItem('mockDocumentsList');
    if (!list) {
      localStorage.setItem('mockDocumentsList', JSON.stringify(INITIAL_DOCUMENTS));
      return INITIAL_DOCUMENTS;
    }
    return JSON.parse(list);
  },

  saveDocuments: (docs: CandidateDocument[]) => {
    localStorage.setItem('mockDocumentsList', JSON.stringify(docs));
    window.dispatchEvent(new Event('storage'));
  },

  getNotifications: (): CandidateNotification[] => {
    const list = localStorage.getItem('mockNotificationsList');
    if (!list) {
      localStorage.setItem('mockNotificationsList', JSON.stringify(INITIAL_NOTIFICATIONS));
      return INITIAL_NOTIFICATIONS;
    }
    return JSON.parse(list);
  },

  saveNotifications: (notifs: CandidateNotification[]) => {
    localStorage.setItem('mockNotificationsList', JSON.stringify(notifs));
    window.dispatchEvent(new Event('storage'));
  },

  getProfile: (email?: string): CandidateProfile => {
    const key = `mockCandidateProfile_${email || 'generic'}`;
    const data = localStorage.getItem(key);
    if (!data) {
      const defaultProfile = { ...INITIAL_PROFILE };
      if (email) defaultProfile.email = email;
      localStorage.setItem(key, JSON.stringify(defaultProfile));
      return defaultProfile;
    }
    return JSON.parse(data);
  },

  saveProfile: (profile: CandidateProfile, email?: string) => {
    const key = `mockCandidateProfile_${email || profile.email || 'generic'}`;
    localStorage.setItem(key, JSON.stringify(profile));
    window.dispatchEvent(new Event('storage'));
  }
};
