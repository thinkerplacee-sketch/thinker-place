// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — Engine 2: Difficulty Engine
// ═══════════════════════════════════════════════════════════════════════════════

import { InterviewRuntime, DifficultyLevel, DIFFICULTY_LEVELS } from "../models/interview.types";
import { ENGINE_CONFIG } from "../config/engine.config";

export function adjustDifficulty(
  runtime: InterviewRuntime,
  stageTarget: DifficultyLevel,
): DifficultyLevel {
  if (runtime.performanceHistory.length < ENGINE_CONFIG.difficulty.historyWindowSize) {
    return stageTarget;
  }

  const windowSize = ENGINE_CONFIG.difficulty.historyWindowSize;
  const recent = runtime.performanceHistory.slice(-windowSize);
  const avgScore = recent.reduce((sum, p) => sum + p.answerScore, 0) / recent.length;
  const currentIdx = DIFFICULTY_LEVELS.indexOf(runtime.currentDifficulty);

  if (
    avgScore >= ENGINE_CONFIG.difficulty.upgradeScoreThreshold &&
    currentIdx < DIFFICULTY_LEVELS.length - 1
  ) {
    return DIFFICULTY_LEVELS[currentIdx + 1];
  }
  if (avgScore <= ENGINE_CONFIG.difficulty.downgradeScoreThreshold && currentIdx > 0) {
    return DIFFICULTY_LEVELS[currentIdx - 1];
  }
  return runtime.currentDifficulty;
}

export function applyStressDowngrade(runtime: InterviewRuntime): InterviewRuntime {
  const currentIdx = DIFFICULTY_LEVELS.indexOf(runtime.currentDifficulty);
  const newDifficulty = currentIdx > 0 ? DIFFICULTY_LEVELS[0] : "Easy";

  return {
    ...runtime,
    currentDifficulty: newDifficulty,
    stressCounter: 0,
    lastFollowUpStrategy:
      "[CANDIDATE STRESS DETECTED]: Offer brief verbal encouragement and ask a simpler foundational question.",
  };
}
