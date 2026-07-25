// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — Core Domain Types & Schemas
// ═══════════════════════════════════════════════════════════════════════════════

export type DifficultyLevel = "Easy" | "Intermediate" | "Advanced" | "Senior" | "Architect";
export const DIFFICULTY_LEVELS: DifficultyLevel[] = ["Easy", "Intermediate", "Advanced", "Senior", "Architect"];

export interface InterviewMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

// ─── Blueprint Types (Immutable — generated or loaded from template) ───

export interface SkillBlueprint {
  name: string;
  category: string;        // "technical", "behavioral", "domain"
  priority: "required" | "preferred" | "bonus";
  subTopics: string[];     // e.g. ["hooks", "context", "performance", "SSR"]
  weight?: number;         // Percentage weight (0-100)
}

export interface CompletionRule {
  type: "verify_skills" | "question_count" | "hybrid";
  minQuestions: number;       // Always ask at least this many
  maxQuestions: number;       // Never ask more than this many
  skillsToVerify: string[];   // Stage complete when these are verified
}

export interface StageBlueprint {
  name: string;
  targetSkills: string[];       // Skills to verify in this stage
  completionRule: CompletionRule;
  targetDifficulty: DifficultyLevel;
}

export interface EvaluationCriterion {
  name: string;
  weight: number;             // 0-1, all weights should sum to ~1.0
  description: string;
}

export interface InterviewBlueprint {
  role: string;
  department: string;
  experienceLevel: string;
  duration: number;
  stages: StageBlueprint[];
  evaluationCriteria: EvaluationCriterion[];
  skills: SkillBlueprint[];
  totalEstimatedQuestions: number;
  jobDescription: string;
  resumeText: string;
  candidateName: string;
}

// ─── Runtime Types (Mutable — updated turn-by-turn) ───

export interface SkillEvidence {
  turn: number;
  question: string;
  evidence: string;
  score: number;
}

export interface SkillRecord {
  confidence: number;         // 0-1.0
  verified: boolean;
  evidence: SkillEvidence[];
  questionsAsked: number;
  coverage?: number;          // 0-100 percentage
}

export interface KnowledgeNode {
  entity: string;             // "Infosys", "CRM Project", "React"
  type: "company" | "project" | "technology" | "responsibility" | "achievement" | "metric";
  connections: string[];      // Entities this node connects to
  turn: number;
}

export interface TopicCoverageNode {
  skill: string;
  subTopic: string;
  covered: boolean;
  score: number;              // 0-10
  turn: number;               // Turn when covered
}

export interface PerformanceRecord {
  turn: number;
  stage: string;
  difficulty: DifficultyLevel;
  answerScore: number;
  confidence: number;
  skillsVerified: string[];
  weaknessesFound: string[];
  answerDepth: "shallow" | "moderate" | "deep";
  evidenceStatements?: string[];
}

export interface StageRuntime {
  name: string;
  questionsAsked: number;
  completed: boolean;
  skillsVerified: string[];
}

export interface InterviewRuntime {
  currentStageIndex: number;
  stages: StageRuntime[];
  totalQuestionsAsked: number;
  skills: Record<string, SkillRecord>;
  knowledgeGraph: KnowledgeNode[];
  topicCoverage: TopicCoverageNode[];
  askedQuestions: string[];
  currentDifficulty: DifficultyLevel;
  performanceTrajectory: "improving" | "steady" | "declining";
  performanceHistory: PerformanceRecord[];
  lastFollowUpStrategy: string;
  startTime: number;
  stressCounter?: number;
  curiosityScore?: number;
  recentCategories?: string[];
  consecutiveFollowUps?: number;
}

// ─── Structured LLM Output ───

export interface StructuredLLMResponse {
  question: string;
  reasoning: string;
  skillTarget: string;
  difficulty: DifficultyLevel | string;
  expectedEvidence: string[];
  followUpStrategy: string;
  stage?: string;
  category?: string;
  followUp?: boolean;
  skillsEvaluated?: string[];
  memorySummary?: string;
  nextFocus?: string;
  interviewProgress?: number;
  confidence?: number;
}

export interface AnswerAnalysis {
  answerScore: number;
  confidence: number;
  answerDepth: "shallow" | "moderate" | "deep";
  skillsMentioned: string[];
  weaknessesDetected: string[];
  factsExtracted: string[];
  knowledgeNodes: KnowledgeNode[];
  evidenceStatements: string[];
}

// ─── Event Store ───

export type EventType =
  | "INTERVIEW_STARTED" | "BLUEPRINT_CREATED" | "RUNTIME_INITIALIZED"
  | "QUESTION_GENERATED" | "ANSWER_RECEIVED"
  | "SKILL_VERIFIED" | "SKILL_WEAK" | "EVIDENCE_ADDED"
  | "KNOWLEDGE_NODE_ADDED"
  | "DIFFICULTY_INCREASED" | "DIFFICULTY_DECREASED"
  | "STAGE_COMPLETED" | "STAGE_ADVANCED"
  | "DUPLICATE_BLOCKED"
  | "INTERVIEW_ENDED" | "EVALUATION_GENERATED";

export interface InterviewEvent {
  id: string;
  type: EventType;
  timestamp: string;
  turn: number;
  data: Record<string, any>;
}

// ─── Final Evaluation & HR Decision Reporting ───

export interface EvidenceScore {
  score: number;
  evidence: string[];
}

export interface HRDecisionReport {
  recommendation: "Proceed" | "Hold" | "Reject";
  confidence: number;
  reason: string;
  recommendedLevel: string;
  missingSkills: string[];
  trainingRecommendation: string[];
}

export interface AIInterviewEvaluation {
  overallScore: number;
  recommendation: "Strong Hire" | "Hire" | "Hold for Review" | "Needs Further Evaluation" | "Not Recommended";
  technical: number;
  communication: number;
  leadership: number;
  analyticalThinking: number;
  problemSolving: number;
  confidence: number;
  jobMatch: number;
  experienceMatch: number;
  resumeAuthenticity: "High" | "Medium" | "Low";
  strengths: string[];
  weaknesses: string[];
  verifiedSkills: string[];
  missingSkills: string[];
  concerns: string[];
  interviewSummary: string;
  nextStepRecommendation: string;
  stagesCompleted: string[];
  performanceHistory: PerformanceRecord[];
  knowledgeGraph: KnowledgeNode[];
  topicCoverage: TopicCoverageNode[];
  hrDecisionReport?: HRDecisionReport;
}

// ─── Enterprise Session State & Versioning ───

export interface FeatureFlags {
  stressDetection: boolean;
  voiceAwareness: boolean;
  adaptiveDifficulty: boolean;
  duplicateDetection: boolean;
}

export interface VersionConfig {
  promptVersion: string;
  engineVersion: string;
  evaluationVersion: string;
  rubricVersion: string;
}

export interface InterviewSession {
  sessionId: string;
  candidateId: string;
  jobId: string;
  status: "active" | "completed" | "paused" | "failed";
  blueprint: InterviewBlueprint;
  runtime: InterviewRuntime;
  conversation: InterviewMessage[];
  events: InterviewEvent[];
  featureFlags: FeatureFlags;
  versionConfig: VersionConfig;
  createdAt: string;
  updatedAt: string;
}
