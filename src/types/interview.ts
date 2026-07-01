export type InterviewStage = "scheduling" | "scheduled" | "completed" | "feedback_pending" | "ceo_review" | "decision_made";
export type DecisionStatus = "pending" | "approved" | "rejected" | "hold";
export type InterviewerRole = "technical" | "culture" | "ceo" | "hr";

export interface InterviewSession {
  id: string;
  candidateId: string;
  candidateName: string;
  role: string;
  stage: InterviewStage;
  scheduledAt?: string;
  durationMinutes: number;
  interviewers: InterviewerInfo[];
  meetingLink?: string;
}

export interface InterviewerInfo {
  id: string;
  name: string;
  avatarUrl: string;
  role: InterviewerRole;
  status: "pending" | "accepted" | "declined";
}

export interface InterviewFeedback {
  id: string;
  interviewId: string;
  interviewerId: string;
  technicalScore: number;
  communicationScore: number;
  culturalFitScore: number;
  leadershipPotential: number;
  strengths: string[];
  weaknesses: string[];
  overallRecommendation: "hire" | "strong_hire" | "no_hire";
  notes: string;
  submittedAt: string;
}

export interface AISummary {
  id: string;
  candidateId: string;
  interviewIds: string[];
  executiveSummary: string;
  keyStrengths: string[];
  identifiedRisks: string[];
  recommendedAction: DecisionStatus;
  confidenceScore: number; // 0-100
  generatedAt: string;
}

export interface CollaborationComment {
  id: string;
  candidateId: string;
  authorId: string;
  authorName: string;
  content: string;
  timestamp: string;
  mentions: string[];
}

export interface CEODecision {
  candidateId: string;
  status: DecisionStatus;
  notes: string;
  decidedAt: string;
  decidedBy: string;
}
