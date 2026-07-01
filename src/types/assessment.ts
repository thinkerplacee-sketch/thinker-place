export type AssessmentType = "coding" | "mcq" | "descriptive" | "scenario";
export type AssessmentStatus = "pending" | "in_progress" | "completed" | "evaluated" | "flagged";

export interface AssessmentContext {
  id: string;
  candidateId: string;
  roleId: string;
  type: AssessmentType;
  title: string;
  description: string;
  durationMinutes: number;
  status: AssessmentStatus;
  startedAt?: string;
  completedAt?: string;
}

export interface CodingQuestion {
  id: string;
  title: string;
  description: string;
  languageConstraints: string[];
  initialCode: string;
  testCases: TestCase[];
  difficulty: "easy" | "medium" | "hard" | "expert";
}

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  weight: number;
}

export interface AntiCheatEvent {
  id: string;
  timestamp: string;
  type: "tab_switch" | "copy_paste" | "lost_focus" | "suspicious_activity";
  severity: "low" | "medium" | "high" | "critical";
  description: string;
}

export interface AIEvaluationScore {
  technicalAccuracy: number;
  codeQuality: number;
  optimizationEfficiency: number;
  logicClarity: number;
  problemSolvingAbility: number;
  overallScore: number;
  aiReasoning: string;
  confidenceScore: number;
  recommendation: "pass" | "review" | "fail";
}

export interface AssessmentEvaluation {
  id: string;
  assessmentId: string;
  candidateId: string;
  aiScore: AIEvaluationScore;
  antiCheatScore: number; // 0-100, 100 being perfectly clean
  antiCheatEvents: AntiCheatEvent[];
  recruiterOverride?: "pass" | "fail" | "re-test";
}
