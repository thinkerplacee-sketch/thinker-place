export type ApplicationStage = "applied" | "ai_screening" | "technical" | "ceo" | "hr" | "hired" | "rejected";

export type AIRecommendationScore = "strong_yes" | "yes" | "manual_review" | "no";

export interface CandidateScores {
  skillsMatch: number;      // 25%
  experienceRelevance: number; // 20%
  technicalDepth: number;   // 15%
  communicationQuality: number; // 10%
  educationQuality: number; // 10%
  industryFit: number;      // 10%
  careerStability: number;  // 5%
  resumeQuality: number;    // 5%
  overallScore: number;     // calculated
}

export interface AIRecognizedSkill {
  skill: string;
  category: "core" | "secondary" | "domain";
  confidence: number;
  extractedFrom: string;
}

export interface CandidateIntelligence {
  id: string;
  candidateId: string;
  name: string;
  roleContext: string;
  stage: ApplicationStage;
  
  scores: CandidateScores;
  
  skills: AIRecognizedSkill[];
  
  strengths: string[];
  weaknesses: string[];
  missingSkills: string[];
  cultureFitIndicators: string[];
  
  recommendation: AIRecommendationScore;
  aiReasoning: string;
  confidenceScore: number; // 0-100 indicating Automated confidence
  
  workflowEvents: AuditLogEvent[];
  
  lastUpdated: string;
  status: "parsing" | "analyzing" | "completed" | "flagged";
}

export interface AuditLogEvent {
  id: string;
  timestamp: string;
  actor: "system" | "Automation" | "recruiter";
  action: string;
  details: string;
  confidence?: number;
}
