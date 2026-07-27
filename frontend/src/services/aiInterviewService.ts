// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — Backward-Compatible Service Facade
// ═══════════════════════════════════════════════════════════════════════════════
// This service acts as a clean facade, delegating all logic to the modular
// architecture in src/interview/ while preserving 100% backward compatibility
// for existing hooks (e.g. useAIInterview).
// ═══════════════════════════════════════════════════════════════════════════════

import {
  InterviewBlueprint,
  InterviewRuntime,
  InterviewMessage,
  InterviewEvent,
  AIInterviewEvaluation,
  StructuredLLMResponse,
} from "@/interview/models/interview.types";
import {
  initRuntime,
  generateBlueprint as generateBlueprintOrchestrator,
  processAnswer as processAnswerOrchestrator,
  generateNextQuestion,
  generateFinalEvaluation as generateFinalEvaluationOrchestrator,
  createEvent as createEventOrchestrator,
} from "@/interview/orchestrator/InterviewOrchestrator";
import { isInterviewComplete } from "@/interview/engines/StageManager";
import { DIFFICULTY_LEVELS } from "@/interview/models/interview.types";

// Re-export core domain types for frontend hooks and services
export type {
  DifficultyLevel,
  InterviewMessage,
  SkillBlueprint,
  StageBlueprint,
  CompletionRule,
  EvaluationCriterion,
  InterviewBlueprint,
  SkillEvidence,
  SkillRecord,
  KnowledgeNode,
  TopicCoverageNode,
  PerformanceRecord,
  StageRuntime,
  InterviewRuntime,
  StructuredLLMResponse,
  EventType,
  InterviewEvent,
  AIInterviewEvaluation,
  AnswerAnalysis,
  FeatureFlags,
  VersionConfig,
  InterviewSession,
  HRDecisionReport,
} from "@/interview/models/interview.types";

// Re-export speech utilities
export { cleanSpokenText, transcribeAudio } from "@/interview/utils/speechUtils";

// Re-export event store utility
export const createEvent = createEventOrchestrator;

// Re-export blueprint generator
export const generateBlueprint = generateBlueprintOrchestrator;

// Map initializeRuntime to initRuntime
export function initializeRuntime(blueprint: InterviewBlueprint): InterviewRuntime {
  return initRuntime(blueprint);
}

export interface OrchestratorResult {
  question: string;
  updatedRuntime: InterviewRuntime;
  events: InterviewEvent[];
  isComplete: boolean;
  evaluation?: AIInterviewEvaluation;
  closingText?: string;
  structured?: StructuredLLMResponse;
}

const DEFAULT_NVIDIA_API_KEY =
  import.meta.env.VITE_NVIDIA_API_KEY ||
  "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";

// ─── Master Orchestrator Facade: processAnswer() ───
export async function processAnswer(
  candidateAnswer: string,
  blueprint: InterviewBlueprint,
  currentRuntime: InterviewRuntime,
  conversation: InterviewMessage[],
  lastQuestion: string,
): Promise<OrchestratorResult> {
  console.log(
    "[Service Facade] Delegating processAnswer() to src/interview/ engines. Turn:",
    currentRuntime.totalQuestionsAsked + 1,
  );
  const events: InterviewEvent[] = [];
  const turn = currentRuntime.totalQuestionsAsked + 1;

  events.push(
    createEvent("ANSWER_RECEIVED", turn, { answerPreview: candidateAnswer.substring(0, 150) }),
  );

  // 1. Process answer via Engine 5 (PerformanceEvaluator)
  const {
    updatedRuntime: runtimeAfterAnswer,
    analysis,
    record,
  } = processAnswerOrchestrator(blueprint, currentRuntime, candidateAnswer, lastQuestion);

  // Log skill verification events
  for (const skill of record.skillsVerified) {
    events.push(
      createEvent("SKILL_VERIFIED", turn, {
        skill,
        confidence: runtimeAfterAnswer.skills[skill]?.confidence,
      }),
    );
  }
  for (const weakness of record.weaknessesFound) {
    events.push(createEvent("SKILL_WEAK", turn, { weakness }));
  }
  for (const node of analysis.knowledgeNodes) {
    events.push(
      createEvent("KNOWLEDGE_NODE_ADDED", turn, { entity: node.entity, type: node.type }),
    );
  }

  // 2. Check Interview Completion via Engine 1 (StageManager)
  if (isInterviewComplete(blueprint, runtimeAfterAnswer)) {
    console.log(
      "[Service Facade] Interview complete. Generating final evaluation via DecisionEngine & ReportGenerator...",
    );
    events.push(createEvent("INTERVIEW_ENDED", turn, {}));

    const { closingText, evaluation } = await generateFinalEvaluationOrchestrator(
      blueprint,
      runtimeAfterAnswer,
      conversation,
      DEFAULT_NVIDIA_API_KEY,
    );

    events.push(
      createEvent("EVALUATION_GENERATED", turn, {
        overallScore: evaluation.overallScore,
        recommendation: evaluation.recommendation,
      }),
    );
    return {
      question: closingText,
      updatedRuntime: runtimeAfterAnswer,
      events,
      isComplete: true,
      evaluation,
      closingText,
    };
  }

  // 3. Generate Next Question via Orchestrator Pipeline (StageManager -> DifficultyEngine -> PromptBuilder -> NvidiaProvider -> ResponseParser -> DuplicateDetector)
  console.log("[Service Facade] Generating next question via modular Orchestrator pipeline...");
  const nextResult = await generateNextQuestion(
    DEFAULT_NVIDIA_API_KEY,
    blueprint,
    runtimeAfterAnswer,
    conversation,
    analysis,
  );

  if (nextResult.stageAdvanced) {
    events.push(
      createEvent("STAGE_ADVANCED", turn, {
        newStageIndex: nextResult.updatedRuntime.currentStageIndex,
      }),
    );
  }

  if (nextResult.updatedRuntime.currentDifficulty !== currentRuntime.currentDifficulty) {
    const fromIdx = DIFFICULTY_LEVELS.indexOf(currentRuntime.currentDifficulty);
    const toIdx = DIFFICULTY_LEVELS.indexOf(nextResult.updatedRuntime.currentDifficulty);
    const dir = toIdx > fromIdx ? "DIFFICULTY_INCREASED" : "DIFFICULTY_DECREASED";
    events.push(
      createEvent(dir, turn, {
        from: currentRuntime.currentDifficulty,
        to: nextResult.updatedRuntime.currentDifficulty,
      }),
    );
  }

  events.push(
    createEvent("QUESTION_GENERATED", turn, {
      question: nextResult.question.substring(0, 100),
      difficulty: nextResult.updatedRuntime.currentDifficulty,
    }),
  );

  if (nextResult.isComplete) {
    const { closingText, evaluation } = await generateFinalEvaluationOrchestrator(
      blueprint,
      nextResult.updatedRuntime,
      conversation,
      DEFAULT_NVIDIA_API_KEY,
    );
    return {
      question: closingText,
      updatedRuntime: nextResult.updatedRuntime,
      events,
      isComplete: true,
      evaluation,
      closingText,
    };
  }

  return {
    question: nextResult.question,
    updatedRuntime: nextResult.updatedRuntime,
    events,
    isComplete: false,
    structured: nextResult.structured,
  };
}

// Re-export final evaluation generator
export async function generateFinalEvaluation(
  blueprint: InterviewBlueprint,
  runtime: InterviewRuntime,
  conversation: InterviewMessage[],
): Promise<{ closingText: string; evaluation: AIInterviewEvaluation }> {
  return await generateFinalEvaluationOrchestrator(
    blueprint,
    runtime,
    conversation,
    DEFAULT_NVIDIA_API_KEY,
  );
}
