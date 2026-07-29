// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — Externalized Engine Configuration
// ═══════════════════════════════════════════════════════════════════════════════

import { FeatureFlags, VersionConfig, DifficultyLevel } from "../models/interview.types";

export interface DuplicateConfig {
  thresholdsByStage: Record<string, number>;
  defaultThreshold: number;
  wordOverlapThreshold: number;
}

export interface StressConfig {
  pauseDurationMs: number;
  maxFillersAllowed: number;
  shortAnswerWordLimit: number;
  lowConfidenceThreshold: number;
  triggerCounterLimit: number;
}

export interface DifficultyConfig {
  maxDifficultyForFresher: DifficultyLevel;
  upgradeScoreThreshold: number;
  downgradeScoreThreshold: number;
  historyWindowSize: number;
}

export interface FollowUpConfig {
  maxConsecutiveFollowUps: number;
}

export interface EngineConfiguration {
  duplicate: DuplicateConfig;
  stress: StressConfig;
  difficulty: DifficultyConfig;
  followUp: FollowUpConfig;
  version: VersionConfig;
  defaultFlags: FeatureFlags;
}

export const ENGINE_CONFIG: EngineConfiguration = {
  duplicate: {
    thresholdsByStage: {
      "Greeting": 0.85,
      "Resume Deep Dive": 0.65,
      "Technical": 0.80,
      "Core Skills": 0.80,
      "Advanced Domain": 0.75,
      "Problem Solving": 0.70,
      "Behavioral": 0.75,
      "Closing": 0.85
    },
    defaultThreshold: 0.75,
    wordOverlapThreshold: 0.70
  },
  stress: {
    pauseDurationMs: 7000,
    maxFillersAllowed: 5,
    shortAnswerWordLimit: 10,
    lowConfidenceThreshold: 0.40,
    triggerCounterLimit: 2
  },
  difficulty: {
    maxDifficultyForFresher: "Intermediate",
    upgradeScoreThreshold: 8.0,
    downgradeScoreThreshold: 4.0,
    historyWindowSize: 3
  },
  followUp: {
    maxConsecutiveFollowUps: 3
  },
  version: {
    promptVersion: "v4.0-enterprise",
    engineVersion: "v2.1",
    evaluationVersion: "v1.8",
    rubricVersion: "v3.0"
  },
  defaultFlags: {
    stressDetection: true,
    voiceAwareness: true,
    adaptiveDifficulty: true,
    duplicateDetection: true
  }
};
