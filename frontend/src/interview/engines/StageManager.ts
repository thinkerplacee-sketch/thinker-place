// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — Engine 1: Stage Manager
// ═══════════════════════════════════════════════════════════════════════════════

import { InterviewBlueprint, InterviewRuntime } from "../models/interview.types";

export function checkStageCompletion(
  blueprint: InterviewBlueprint,
  runtime: InterviewRuntime,
): { completed: boolean; advance: boolean } {
  const stageBlueprint = blueprint.stages[runtime.currentStageIndex];
  const stageRuntime = runtime.stages[runtime.currentStageIndex];
  if (!stageBlueprint || !stageRuntime) {
    return { completed: false, advance: false };
  }

  const rule = stageBlueprint.completionRule;

  // Never complete before minimum questions
  if (stageRuntime.questionsAsked < rule.minQuestions) {
    return { completed: false, advance: false };
  }

  // Always complete at maximum questions
  if (stageRuntime.questionsAsked >= rule.maxQuestions) {
    return { completed: true, advance: true };
  }

  // Hybrid/verify_skills: complete when target skills are verified
  if (rule.type === "verify_skills" || rule.type === "hybrid") {
    const allVerified = rule.skillsToVerify.every((skill) => {
      const record =
        runtime.skills[skill] ||
        Object.values(runtime.skills).find((r) => r && skill.toLowerCase() === skill.toLowerCase());
      return record?.verified || stageRuntime.skillsVerified.includes(skill);
    });
    if (allVerified) {
      return { completed: true, advance: true };
    }
  }

  // Question count: complete when min reached
  if (rule.type === "question_count" && stageRuntime.questionsAsked >= rule.minQuestions) {
    return { completed: true, advance: true };
  }

  return { completed: false, advance: false };
}

export function advanceStage(runtime: InterviewRuntime): InterviewRuntime {
  const updated = {
    ...runtime,
    stages: runtime.stages.map((s, idx) =>
      idx === runtime.currentStageIndex ? { ...s, completed: true } : { ...s },
    ),
    currentStageIndex: runtime.currentStageIndex + 1,
  };
  return updated;
}

export function isInterviewComplete(
  blueprint: InterviewBlueprint,
  runtime: InterviewRuntime,
): boolean {
  return (
    runtime.stages.every((s) => s.completed) || runtime.currentStageIndex >= blueprint.stages.length
  );
}
