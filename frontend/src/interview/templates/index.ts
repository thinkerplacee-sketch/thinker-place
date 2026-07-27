// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — Standardized Reusable Interview Templates
// ═══════════════════════════════════════════════════════════════════════════════

import {
  InterviewBlueprint,
  StageBlueprint,
  SkillBlueprint,
  EvaluationCriterion,
} from "../models/interview.types";

export interface InterviewTemplateDefinition {
  id: string;
  name: string;
  matchingKeywords: string[];
  stages: StageBlueprint[];
  defaultSkills: SkillBlueprint[];
  evaluationCriteria: EvaluationCriterion[];
}

const SEO_SPECIALIST_TEMPLATE: InterviewTemplateDefinition = {
  id: "seo_specialist",
  name: "SEO Specialist",
  matchingKeywords: [
    "seo",
    "search engine",
    "ga4",
    "google analytics",
    "marketing",
    "content optimization",
  ],
  stages: [
    {
      name: "Greeting & Warmup",
      targetSkills: ["introduction"],
      completionRule: {
        type: "question_count",
        minQuestions: 1,
        maxQuestions: 1,
        skillsToVerify: [],
      },
      targetDifficulty: "Easy",
    },
    {
      name: "Resume Deep Dive",
      targetSkills: ["career history", "seo campaigns"],
      completionRule: {
        type: "hybrid",
        minQuestions: 2,
        maxQuestions: 3,
        skillsToVerify: ["career history"],
      },
      targetDifficulty: "Easy",
    },
    {
      name: "Technical SEO",
      targetSkills: ["core web vitals", "indexing", "schema markup", "site audits"],
      completionRule: {
        type: "verify_skills",
        minQuestions: 2,
        maxQuestions: 4,
        skillsToVerify: ["core web vitals", "site audits"],
      },
      targetDifficulty: "Intermediate",
    },
    {
      name: "GA4 & Analytics",
      targetSkills: ["ga4 setup", "conversion tracking", "traffic analysis", "attribution"],
      completionRule: {
        type: "verify_skills",
        minQuestions: 2,
        maxQuestions: 4,
        skillsToVerify: ["ga4 setup", "traffic analysis"],
      },
      targetDifficulty: "Intermediate",
    },
    {
      name: "Google Ads & Paid",
      targetSkills: ["keyword bidding", "roas", "campaign optimization"],
      completionRule: {
        type: "verify_skills",
        minQuestions: 1,
        maxQuestions: 3,
        skillsToVerify: ["campaign optimization"],
      },
      targetDifficulty: "Advanced",
    },
    {
      name: "Project Deep Dive",
      targetSkills: ["organic growth strategy", "problem solving"],
      completionRule: {
        type: "question_count",
        minQuestions: 2,
        maxQuestions: 3,
        skillsToVerify: [],
      },
      targetDifficulty: "Advanced",
    },
    {
      name: "Behavioral & Cultural",
      targetSkills: ["team collaboration", "client communication", "adaptability"],
      completionRule: {
        type: "question_count",
        minQuestions: 2,
        maxQuestions: 3,
        skillsToVerify: [],
      },
      targetDifficulty: "Intermediate",
    },
    {
      name: "Closing",
      targetSkills: ["candidate questions"],
      completionRule: {
        type: "question_count",
        minQuestions: 1,
        maxQuestions: 1,
        skillsToVerify: [],
      },
      targetDifficulty: "Easy",
    },
  ],
  defaultSkills: [
    {
      name: "Technical SEO",
      category: "technical",
      priority: "required",
      subTopics: ["audits", "schema", "indexing", "core web vitals"],
      weight: 35,
    },
    {
      name: "GA4 & Analytics",
      category: "technical",
      priority: "required",
      subTopics: ["conversion tracking", "attribution", "funnel analysis"],
      weight: 25,
    },
    {
      name: "Content & On-Page SEO",
      category: "technical",
      priority: "required",
      subTopics: ["keyword research", "intent matching", "content strategy"],
      weight: 15,
    },
    {
      name: "Communication",
      category: "behavioral",
      priority: "required",
      subTopics: ["stakeholder reporting", "clarity"],
      weight: 15,
    },
    {
      name: "Problem Solving",
      category: "behavioral",
      priority: "preferred",
      subTopics: ["traffic drop analysis", "algorithm recovery"],
      weight: 10,
    },
  ],
  evaluationCriteria: [
    {
      name: "Technical SEO Mastery",
      weight: 0.35,
      description: "Ability to conduct deep technical site audits and resolve indexing issues",
    },
    {
      name: "Data Analytics & GA4",
      weight: 0.25,
      description: "Proficiency in tracking setup, attribution modeling, and data-driven decisions",
    },
    {
      name: "Strategic Growth",
      weight: 0.15,
      description: "Track record of scaling organic growth and keyword rankings",
    },
    {
      name: "Communication & Clarity",
      weight: 0.15,
      description: "Ability to explain complex SEO concepts to non-technical stakeholders",
    },
    {
      name: "Cultural Fit & Adaptability",
      weight: 0.1,
      description: "Teamwork, continuous learning, and resilience during algorithm shifts",
    },
  ],
};

const SOFTWARE_ENGINEER_TEMPLATE: InterviewTemplateDefinition = {
  id: "software_engineer",
  name: "Software Engineer",
  matchingKeywords: [
    "developer",
    "engineer",
    "software",
    "react",
    "node",
    "frontend",
    "backend",
    "fullstack",
    "javascript",
    "typescript",
    "python",
    "java",
  ],
  stages: [
    {
      name: "Greeting & Warmup",
      targetSkills: ["introduction"],
      completionRule: {
        type: "question_count",
        minQuestions: 1,
        maxQuestions: 1,
        skillsToVerify: [],
      },
      targetDifficulty: "Easy",
    },
    {
      name: "Resume Deep Dive",
      targetSkills: ["career history", "key achievements"],
      completionRule: {
        type: "hybrid",
        minQuestions: 2,
        maxQuestions: 3,
        skillsToVerify: ["career history"],
      },
      targetDifficulty: "Easy",
    },
    {
      name: "Coding & Architecture",
      targetSkills: ["data structures", "algorithms", "clean code", "design patterns"],
      completionRule: {
        type: "verify_skills",
        minQuestions: 2,
        maxQuestions: 5,
        skillsToVerify: ["clean code", "data structures"],
      },
      targetDifficulty: "Intermediate",
    },
    {
      name: "System Design & Scalability",
      targetSkills: ["api design", "caching", "database modeling", "performance"],
      completionRule: {
        type: "verify_skills",
        minQuestions: 2,
        maxQuestions: 4,
        skillsToVerify: ["api design", "performance"],
      },
      targetDifficulty: "Advanced",
    },
    {
      name: "Project Deep Dive",
      targetSkills: ["technical ownership", "debugging", "trade-offs"],
      completionRule: {
        type: "question_count",
        minQuestions: 2,
        maxQuestions: 3,
        skillsToVerify: [],
      },
      targetDifficulty: "Advanced",
    },
    {
      name: "Behavioral & Leadership",
      targetSkills: ["teamwork", "code review culture", "conflict resolution"],
      completionRule: {
        type: "question_count",
        minQuestions: 2,
        maxQuestions: 3,
        skillsToVerify: [],
      },
      targetDifficulty: "Intermediate",
    },
    {
      name: "Closing",
      targetSkills: ["candidate questions"],
      completionRule: {
        type: "question_count",
        minQuestions: 1,
        maxQuestions: 1,
        skillsToVerify: [],
      },
      targetDifficulty: "Easy",
    },
  ],
  defaultSkills: [
    {
      name: "Core Programming & Architecture",
      category: "technical",
      priority: "required",
      subTopics: ["data structures", "clean code", "algorithms"],
      weight: 35,
    },
    {
      name: "System Design & APIs",
      category: "technical",
      priority: "required",
      subTopics: ["scalability", "caching", "rest/graphql", "databases"],
      weight: 25,
    },
    {
      name: "Debugging & Performance",
      category: "technical",
      priority: "required",
      subTopics: ["profiling", "memory management", "optmization"],
      weight: 15,
    },
    {
      name: "Communication & Teamwork",
      category: "behavioral",
      priority: "required",
      subTopics: ["code reviews", "mentorship", "clarity"],
      weight: 15,
    },
    {
      name: "Problem Solving",
      category: "behavioral",
      priority: "required",
      subTopics: ["analytical reasoning", "trade-off evaluation"],
      weight: 10,
    },
  ],
  evaluationCriteria: [
    {
      name: "Technical Architecture Depth",
      weight: 0.35,
      description: "Mastery of programming principles, design patterns, and system design",
    },
    {
      name: "Problem Solving & Analytical Thinking",
      weight: 0.25,
      description: "Ability to debug complex issues and evaluate engineering trade-offs",
    },
    {
      name: "Execution Quality & Clean Code",
      weight: 0.15,
      description: "Focus on maintainability, testing, and performance optimization",
    },
    {
      name: "Communication & Collaboration",
      weight: 0.15,
      description: "Effectiveness in code reviews, documentation, and team discussions",
    },
    {
      name: "Cultural Fit & Ownership",
      weight: 0.1,
      description: "Accountability, initiative, and continuous learning",
    },
  ],
};

const GENERAL_TEMPLATE: InterviewTemplateDefinition = {
  id: "general_professional",
  name: "General Professional",
  matchingKeywords: [],
  stages: [
    {
      name: "Greeting & Warmup",
      targetSkills: ["introduction"],
      completionRule: {
        type: "question_count",
        minQuestions: 1,
        maxQuestions: 1,
        skillsToVerify: [],
      },
      targetDifficulty: "Easy",
    },
    {
      name: "Resume Deep Dive",
      targetSkills: ["career background", "role motivation"],
      completionRule: {
        type: "hybrid",
        minQuestions: 2,
        maxQuestions: 3,
        skillsToVerify: ["career background"],
      },
      targetDifficulty: "Easy",
    },
    {
      name: "Core Domain Skills",
      targetSkills: ["primary technical skills"],
      completionRule: {
        type: "verify_skills",
        minQuestions: 2,
        maxQuestions: 5,
        skillsToVerify: ["primary technical skills"],
      },
      targetDifficulty: "Intermediate",
    },
    {
      name: "Advanced Applications",
      targetSkills: ["complex problem solving", "domain expertise"],
      completionRule: {
        type: "verify_skills",
        minQuestions: 2,
        maxQuestions: 4,
        skillsToVerify: ["domain expertise"],
      },
      targetDifficulty: "Advanced",
    },
    {
      name: "Project Deep Dive",
      targetSkills: ["project ownership", "execution"],
      completionRule: {
        type: "question_count",
        minQuestions: 2,
        maxQuestions: 3,
        skillsToVerify: [],
      },
      targetDifficulty: "Senior",
    },
    {
      name: "Behavioral & Leadership",
      targetSkills: ["teamwork", "communication", "conflict resolution"],
      completionRule: {
        type: "question_count",
        minQuestions: 2,
        maxQuestions: 3,
        skillsToVerify: [],
      },
      targetDifficulty: "Intermediate",
    },
    {
      name: "Closing",
      targetSkills: ["candidate questions"],
      completionRule: {
        type: "question_count",
        minQuestions: 1,
        maxQuestions: 1,
        skillsToVerify: [],
      },
      targetDifficulty: "Easy",
    },
  ],
  defaultSkills: [
    {
      name: "Domain Expertise",
      category: "technical",
      priority: "required",
      subTopics: ["core methodologies", "best practices"],
      weight: 40,
    },
    {
      name: "Problem Solving",
      category: "behavioral",
      priority: "required",
      subTopics: ["analytical thinking", "decision making"],
      weight: 25,
    },
    {
      name: "Communication",
      category: "behavioral",
      priority: "required",
      subTopics: ["clarity", "stakeholder management"],
      weight: 20,
    },
    {
      name: "Leadership & Teamwork",
      category: "behavioral",
      priority: "preferred",
      subTopics: ["collaboration", "accountability"],
      weight: 15,
    },
  ],
  evaluationCriteria: [
    {
      name: "Domain Competency",
      weight: 0.4,
      description: "Mastery of required job skills and methodologies",
    },
    {
      name: "Analytical Problem Solving",
      weight: 0.25,
      description: "Ability to dissect complex challenges and execute data-driven solutions",
    },
    {
      name: "Communication & Clarity",
      weight: 0.2,
      description: "Articulation of ideas and stakeholder interaction",
    },
    {
      name: "Leadership & Cultural Fit",
      weight: 0.15,
      description: "Team alignment, ownership, and adaptability",
    },
  ],
};

const TEMPLATES: InterviewTemplateDefinition[] = [
  SEO_SPECIALIST_TEMPLATE,
  SOFTWARE_ENGINEER_TEMPLATE,
  GENERAL_TEMPLATE,
];

export function getTemplateForRole(
  jobTitle: string,
  department: string,
  experienceLevel: string,
  jobDescription: string,
  resumeText: string,
  requiredSkillNames: string[],
  candidateName: string,
): InterviewBlueprint {
  const combinedText = `${jobTitle} ${department} ${jobDescription}`.toLowerCase();

  let selectedTemplate = GENERAL_TEMPLATE;
  for (const tmpl of TEMPLATES) {
    if (tmpl.id === "general_professional") continue;
    if (tmpl.matchingKeywords.some((kw) => combinedText.includes(kw))) {
      selectedTemplate = tmpl;
      break;
    }
  }

  // Customize skills with requiredSkillNames from job apply
  const skills: SkillBlueprint[] = [...selectedTemplate.defaultSkills];
  for (const reqSkill of requiredSkillNames) {
    if (!skills.some((s) => s.name.toLowerCase() === reqSkill.toLowerCase())) {
      skills.unshift({
        name: reqSkill,
        category: "technical",
        priority: "required",
        subTopics: [reqSkill.toLowerCase(), "best practices", "real-world application"],
        weight: Math.max(10, Math.floor(40 / Math.max(1, requiredSkillNames.length))),
      });
    }
  }

  // Deep clone stages
  const stages: StageBlueprint[] = selectedTemplate.stages.map((s) => ({
    ...s,
    targetSkills: [...s.targetSkills],
    completionRule: { ...s.completionRule, skillsToVerify: [...s.completionRule.skillsToVerify] },
  }));

  // Ensure required skills are assigned to Technical/Core stages
  const techStage = stages.find(
    (s) => s.name.includes("Technical") || s.name.includes("Coding") || s.name.includes("Core"),
  );
  if (techStage) {
    const topReqSkills = requiredSkillNames.slice(0, 4);
    techStage.targetSkills = Array.from(new Set([...techStage.targetSkills, ...topReqSkills]));
    if (techStage.completionRule.skillsToVerify.length === 0) {
      techStage.completionRule.skillsToVerify = topReqSkills;
    }
  }

  // Adjust question count targets based on experience level
  const isFresher = /fresher|intern|entry|0-1|junior/i.test(experienceLevel);
  const isSenior = /senior|lead|principal|architect|5\+|10\+/i.test(experienceLevel);

  if (isFresher) {
    // Target 10-12 total questions
    for (const stage of stages) {
      if (stage.name.includes("Greeting") || stage.name.includes("Closing")) continue;
      stage.completionRule.minQuestions = Math.max(1, stage.completionRule.minQuestions - 1);
      stage.completionRule.maxQuestions = Math.max(2, stage.completionRule.maxQuestions - 1);
    }
  } else if (isSenior) {
    // Target 20-22 total questions
    for (const stage of stages) {
      if (stage.name.includes("Greeting") || stage.name.includes("Closing")) continue;
      stage.completionRule.minQuestions += 1;
      stage.completionRule.maxQuestions += 1;
    }
  }

  const totalEstimatedQuestions = stages.reduce(
    (sum, s) =>
      sum + Math.ceil((s.completionRule.minQuestions + s.completionRule.maxQuestions) / 2),
    0,
  );

  return {
    role: jobTitle,
    department,
    experienceLevel,
    duration: isFresher ? 30 : isSenior ? 50 : 40,
    stages,
    evaluationCriteria: selectedTemplate.evaluationCriteria,
    skills,
    totalEstimatedQuestions,
    jobDescription,
    resumeText,
    candidateName,
  };
}
