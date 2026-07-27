// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — Central Interview Orchestrator
// ═══════════════════════════════════════════════════════════════════════════════

import {
  InterviewBlueprint,
  InterviewRuntime,
  InterviewSession,
  InterviewMessage,
  StructuredLLMResponse,
  AnswerAnalysis,
  PerformanceRecord,
  AIInterviewEvaluation,
  EventType,
  InterviewEvent,
  DifficultyLevel,
} from "../models/interview.types";
import { ENGINE_CONFIG } from "../config/engine.config";
import { getTemplateForRole } from "../templates/index";
import { checkStageCompletion, advanceStage, isInterviewComplete } from "../engines/StageManager";
import { adjustDifficulty } from "../engines/DifficultyEngine";
import { isDuplicate } from "../engines/DuplicateDetector";
import { updateRuntimeWithAnswer } from "../engines/PerformanceEvaluator";
import { generateFinalReport } from "../engines/ReportGenerator";
import { buildPrompt } from "../llm/PromptBuilder";
import { parseStructuredResponse } from "../llm/ResponseParser";
import { callLLM } from "../llm/NvidiaProvider";
import { cleanSpokenText } from "../utils/speechUtils";

// ─── Section 1: Event Store ───
let eventCounter = 0;
export function createEvent(
  type: EventType,
  turn: number,
  data: Record<string, any> = {},
): InterviewEvent {
  return {
    id: `evt-${++eventCounter}-${Date.now()}`,
    type,
    timestamp: new Date().toISOString(),
    turn,
    data,
  };
}

// ─── Section 2: Blueprint & Runtime Initialization ───
export async function generateBlueprint(
  jobTitle: string,
  department: string,
  experienceLevel: string,
  jobDescription: string,
  resumeText: string,
  requiredSkillNames: string[] = [],
  candidateName = "Candidate",
): Promise<InterviewBlueprint> {
  return getTemplateForRole(
    jobTitle,
    department,
    experienceLevel,
    jobDescription,
    resumeText,
    requiredSkillNames,
    candidateName,
  );
}

export function initRuntime(blueprint: InterviewBlueprint): InterviewRuntime {
  const isFresher = /fresher|intern|entry|0-1|junior/i.test(blueprint.experienceLevel);
  const initialDifficulty: DifficultyLevel = isFresher ? "Easy" : "Intermediate";

  const stages = blueprint.stages.map((s) => ({
    name: s.name,
    questionsAsked: 0,
    completed: false,
    skillsVerified: [],
  }));

  const skills: Record<string, any> = {};
  for (const s of blueprint.skills) {
    skills[s.name] = {
      confidence: 0,
      verified: false,
      evidence: [],
      questionsAsked: 0,
      coverage: 0,
    };
  }

  const topicCoverage = blueprint.skills.flatMap((skill) =>
    skill.subTopics.map((st) => ({
      skill: skill.name,
      subTopic: st,
      covered: false,
      score: 0,
      turn: 0,
    })),
  );

  return {
    currentStageIndex: 0,
    currentDifficulty: initialDifficulty,
    totalQuestionsAsked: 0,
    startTime: Date.now(),
    stages,
    skills,
    topicCoverage,
    knowledgeGraph: [],
    performanceHistory: [],
    performanceTrajectory: "steady",
    askedQuestions: [],
    stressCounter: 0,
    lastFollowUpStrategy: "",
  };
}

export function initSession(
  blueprint: InterviewBlueprint,
  candidateId = "cand-0",
  jobId = "job-0",
): InterviewSession {
  const runtime = initRuntime(blueprint);
  return {
    sessionId: `session-${Date.now()}`,
    candidateId,
    jobId,
    status: "active",
    blueprint,
    runtime,
    conversation: [],
    events: [createEvent("INTERVIEW_STARTED", 0, { role: blueprint.role })],
    featureFlags: ENGINE_CONFIG.defaultFlags,
    versionConfig: ENGINE_CONFIG.version,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// ─── Section 3: Question Generation Pipeline ───
export async function generateNextQuestion(
  apiKey: string,
  blueprint: InterviewBlueprint,
  runtime: InterviewRuntime,
  conversation: InterviewMessage[],
  lastAnalysis?: AnswerAnalysis,
): Promise<{
  question: string;
  structured: StructuredLLMResponse;
  updatedRuntime: InterviewRuntime;
  stageAdvanced: boolean;
  isComplete: boolean;
}> {
  let stageAdvanced = false;
  let updatedRuntime = { ...runtime };

  // 1. Check Stage Completion
  const stageCheck = checkStageCompletion(blueprint, updatedRuntime);
  if (stageCheck.advance && updatedRuntime.currentStageIndex < blueprint.stages.length - 1) {
    updatedRuntime = advanceStage(updatedRuntime);
    stageAdvanced = true;
  }

  // 2. Check Interview Completion
  const isComplete = isInterviewComplete(blueprint, updatedRuntime);
  if (isComplete && updatedRuntime.currentStageIndex >= blueprint.stages.length) {
    return {
      question:
        "We have covered all the topics for today. Do you have any questions for me before we wrap up?",
      structured: {
        question:
          "We have covered all the topics for today. Do you have any questions for me before we wrap up?",
        reasoning: "All interview stages completed",
        skillTarget: "Closing",
        difficulty: "Easy",
        expectedEvidence: ["candidate questions"],
        followUpStrategy: "End interview",
        confidence: 1.0,
      },
      updatedRuntime,
      stageAdvanced,
      isComplete: true,
    };
  }

  const currentStage = blueprint.stages[updatedRuntime.currentStageIndex] || blueprint.stages[0];

  // 3. Select Target Skill & Subtopic
  let targetSkill = currentStage.targetSkills[0] || blueprint.skills[0]?.name || "general";
  let targetSubTopic = "core principles and real-world application";

  if (
    updatedRuntime.totalQuestionsAsked === 0 ||
    currentStage.name.toLowerCase().includes("greeting") ||
    currentStage.name.toLowerCase().includes("warmup")
  ) {
    targetSkill = "introduction";
    targetSubTopic =
      "introducing yourself, walking through your career background, and sharing your motivation for this role";
  } else {
    // Find unverified or uncovered skill
    for (const skillName of currentStage.targetSkills) {
      const rec = updatedRuntime.skills[skillName];
      if (rec && !rec.verified) {
        targetSkill = skillName;
        const uncovered = updatedRuntime.topicCoverage.find(
          (tc) => tc.skill === skillName && !tc.covered,
        );
        if (uncovered) targetSubTopic = uncovered.subTopic;
        break;
      }
    }
  }

  // 4. Adjust Difficulty via Engine 2
  const targetDifficulty = adjustDifficulty(
    updatedRuntime,
    currentStage.targetDifficulty || "Intermediate",
  );
  updatedRuntime.currentDifficulty = targetDifficulty;

  // 5. Build Composable Prompt via Engine 8
  const messages = buildPrompt(
    blueprint,
    updatedRuntime,
    conversation,
    targetSkill,
    targetSubTopic,
  );

  // 6. Execute LLM Call with Duplicate Retry & Recovery
  let structured: StructuredLLMResponse | null = null;
  const maxRetries = 2;
  let attempts = 0;

  while (attempts <= maxRetries) {
    attempts++;
    try {
      const rawText = await callLLM(apiKey, messages, 0.6, 400);
      structured = parseStructuredResponse(
        rawText,
        { skill: targetSkill, subTopic: targetSubTopic },
        targetDifficulty,
      );

      const cleanedQuestion = cleanSpokenText(structured.question);
      structured.question = cleanedQuestion;

      // Check for duplicates via Engine 3
      if (isDuplicate(cleanedQuestion, updatedRuntime.askedQuestions, currentStage.name)) {
        console.warn(
          `[InterviewOrchestrator] Duplicate detected on attempt ${attempts}. Requesting unique formulation.`,
        );
        messages.push({ role: "assistant", content: JSON.stringify(structured) });
        messages.push({
          role: "user",
          content: `[SYSTEM ERROR]: That question is too similar to what you asked earlier. Generate a completely DIFFERENT and UNIQUE question testing ${targetSkill} (${targetSubTopic}) from a new angle.`,
        });
        continue;
      }
      break;
    } catch (err) {
      console.warn(`[InterviewOrchestrator] LLM attempt ${attempts} failed:`, err);
      if (attempts > maxRetries) {
        structured = {
          question: `Could you give me an example of how you've handled ${targetSubTopic} within your work with ${targetSkill}?`,
          reasoning: "Fallback after LLM retry exhaustion",
          skillTarget: targetSkill,
          difficulty: targetDifficulty,
          expectedEvidence: [targetSubTopic],
          followUpStrategy: "Explore practical implementation details",
          confidence: 0.7,
        };
      }
    }
  }

  if (!structured) {
    structured = {
      question: `Can you walk me through your practical experience with ${targetSkill}, specifically focusing on ${targetSubTopic}?`,
      reasoning: "Ultimate safety fallback",
      skillTarget: targetSkill,
      difficulty: targetDifficulty,
      expectedEvidence: [targetSubTopic],
      followUpStrategy: "Probe deeper into architecture and results",
      confidence: 0.6,
    };
  }

  // Record asked question in runtime
  updatedRuntime.askedQuestions = [...updatedRuntime.askedQuestions, structured.question];
  if (structured.followUpStrategy) {
    updatedRuntime.lastFollowUpStrategy = structured.followUpStrategy;
  }

  return {
    question: structured.question,
    structured,
    updatedRuntime,
    stageAdvanced,
    isComplete: false,
  };
}

// ─── Section 4: Answer Processing Pipeline ───
export function processAnswer(
  blueprint: InterviewBlueprint,
  runtime: InterviewRuntime,
  answer: string,
  question: string,
  structured?: StructuredLLMResponse,
): {
  updatedRuntime: InterviewRuntime;
  analysis: AnswerAnalysis;
  record: PerformanceRecord;
} {
  return updateRuntimeWithAnswer(runtime, blueprint, answer, question, structured);
}

// ─── Section 5: Evaluation & Report Generation ───
export async function generateFinalEvaluation(
  blueprint: InterviewBlueprint,
  runtime: InterviewRuntime,
  conversation: InterviewMessage[],
  apiKey?: string,
): Promise<{ closingText: string; evaluation: AIInterviewEvaluation }> {
  const generateTextFn = apiKey
    ? async (sysPrompt: string, userPrompt: string) => {
        return await callLLM(
          apiKey,
          [
            { role: "system", content: sysPrompt },
            { role: "user", content: userPrompt },
          ],
          0.4,
          250,
        );
      }
    : undefined;

  return await generateFinalReport(blueprint, runtime, generateTextFn);
}
