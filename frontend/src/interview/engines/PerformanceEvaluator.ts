// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — Engine 5: Performance Evaluator
// ═══════════════════════════════════════════════════════════════════════════════

import {
  InterviewRuntime,
  InterviewBlueprint,
  DifficultyLevel,
  PerformanceRecord,
  AnswerAnalysis,
  StructuredLLMResponse,
  KnowledgeNode,
} from "../models/interview.types";
import { ENGINE_CONFIG } from "../config/engine.config";
import { applyStressDowngrade } from "./DifficultyEngine";

function analyzeSpeech(answer: string): {
  fillerCount: number;
  wordCount: number;
  clarity: number;
} {
  const words = answer.trim().split(/\s+/).filter(Boolean);
  const fillers = (
    answer.match(/\b(um|uh|like|you know|basically|actually|literally|so yeah|i mean)\b/gi) || []
  ).length;
  const clarity = Math.max(30, 100 - fillers * 8);
  return { fillerCount: fillers, wordCount: words.length, clarity };
}

function analyzeTechnical(
  answer: string,
  allSkills: string[],
): { skillsMentioned: string[]; depth: "shallow" | "moderate" | "deep"; score: number } {
  const mentioned = allSkills.filter((s) => answer.toLowerCase().includes(s.toLowerCase()));
  const hasExamples =
    /for example|such as|instance|specifically|project|built|implemented|designed|developed|architecture|pattern|framework/i.test(
      answer,
    );
  const hasMetrics = /\d+/.test(answer);
  const wordCount = answer.trim().split(/\s+/).length;

  let score = 5;
  if (wordCount < 8) score = 2;
  else if (wordCount < 20) score = 4;
  else if (wordCount < 40) score = 6;
  else score = 7;
  if (hasExamples) score = Math.min(10, score + 1);
  if (hasMetrics) score = Math.min(10, score + 1);
  if (mentioned.length >= 2) score = Math.min(10, score + 1);
  if (mentioned.length >= 4) score = Math.min(10, score + 1);

  let depth: "shallow" | "moderate" | "deep" = "moderate";
  if (score >= 8 && hasExamples) depth = "deep";
  if (score <= 4) depth = "shallow";

  return { skillsMentioned: mentioned, depth, score };
}

function extractFactsAndWeaknesses(answer: string): {
  facts: string[];
  weaknesses: string[];
  evidence: string[];
} {
  const facts: string[] = [];
  const weaknesses: string[] = [];
  const evidence: string[] = [];

  const sentences = answer
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 5);
  for (const s of sentences) {
    if (
      /i (built|led|designed|implemented|managed|created|migrated|optimized|scaled|reduced|improved)/i.test(
        s,
      )
    ) {
      facts.push(s);
      evidence.push(`Action quote: "${s}"`);
    } else if (
      /i don'?t know|i am not sure|i haven'?t used|never worked with|not familiar|forgot/i.test(s)
    ) {
      weaknesses.push(s);
      evidence.push(`Hesitation/gap: "${s}"`);
    } else if (/\d+%|\d+ (years|months|users|requests|ms|servers|microservices)/i.test(s)) {
      facts.push(s);
      evidence.push(`Metric quote: "${s}"`);
    }
  }

  if (evidence.length === 0 && sentences.length > 0) {
    evidence.push(`General observation: "${sentences[0]}"`);
  }

  return { facts, weaknesses, evidence };
}

function extractKnowledgeNodes(answer: string, turn: number): KnowledgeNode[] {
  const nodes: KnowledgeNode[] = [];
  const compMatch = answer.match(
    /\b(at|for|with|in) ([A-Z][a-zA-Z0-9]+(?:\s[A-Z][a-zA-Z0-9]+)?)\b/g,
  );
  if (compMatch) {
    for (const m of compMatch) {
      const entity = m.replace(/^(at|for|with|in)\s+/i, "").trim();
      if (
        entity.length > 2 &&
        ![
          "The",
          "An",
          "My",
          "Our",
          "This",
          "That",
          "Some",
          "Many",
          "Any",
          "All",
          "Every",
          "No",
          "Yes",
        ].includes(entity)
      ) {
        if (!nodes.some((n) => n.entity === entity)) {
          nodes.push({ entity, type: "company", connections: [], turn });
        }
      }
    }
  }

  const projMatch = answer.match(
    /\b(?:project|system|app|platform|service|module|pipeline|dashboard)\b[^.!?]*/gi,
  );
  if (projMatch && projMatch[0].length > 5 && projMatch[0].length < 60) {
    nodes.push({ entity: projMatch[0].trim(), type: "project", connections: [], turn });
  }

  const metricMatch = answer.match(
    /\d+(?:%|x|ms|s|m|k|mb|gb|tb|users|requests|queries|seconds|minutes|hours|days|weeks|months|years)/gi,
  );
  if (metricMatch) {
    for (const m of metricMatch.slice(0, 3)) {
      nodes.push({ entity: m, type: "metric", connections: [], turn });
    }
  }

  return nodes;
}

export function analyzeAnswer(
  answer: string,
  question: string,
  turn: number,
  stageName: string,
  currentDifficulty: DifficultyLevel,
  allSkills: string[],
  structured?: StructuredLLMResponse,
): { analysis: AnswerAnalysis; record: PerformanceRecord } {
  const speech = analyzeSpeech(answer);
  const technical = analyzeTechnical(answer, allSkills);
  const fw = extractFactsAndWeaknesses(answer);
  const nodes = extractKnowledgeNodes(answer, turn);

  let finalScore = technical.score;
  if (speech.clarity < 50) finalScore = Math.max(1, finalScore - 1);
  if (fw.weaknesses.length > 0) finalScore = Math.max(1, finalScore - 2);

  const confidence =
    structured?.confidence ??
    Math.min(1.0, Math.max(0.1, (speech.clarity / 100) * 0.5 + (finalScore / 10) * 0.5));

  const analysis: AnswerAnalysis = {
    answerScore: finalScore,
    confidence,
    answerDepth: technical.depth,
    skillsMentioned: technical.skillsMentioned,
    weaknessesDetected: fw.weaknesses,
    factsExtracted: fw.facts,
    knowledgeNodes: nodes,
    evidenceStatements: fw.evidence,
  };

  const record: PerformanceRecord = {
    turn,
    stage: stageName,
    difficulty: currentDifficulty,
    answerScore: finalScore,
    confidence,
    skillsVerified: finalScore >= 6 ? technical.skillsMentioned : [],
    weaknessesFound: fw.weaknesses,
    answerDepth: technical.depth,
    evidenceStatements: fw.evidence,
  };

  return { analysis, record };
}

export function updateRuntimeWithAnswer(
  runtime: InterviewRuntime,
  blueprint: InterviewBlueprint,
  answer: string,
  question: string,
  structured?: StructuredLLMResponse,
): { updatedRuntime: InterviewRuntime; analysis: AnswerAnalysis; record: PerformanceRecord } {
  const stageName = blueprint.stages[runtime.currentStageIndex]?.name || "General";
  const allSkills = blueprint.skills.map((s) => s.name);
  const { analysis, record } = analyzeAnswer(
    answer,
    question,
    runtime.totalQuestionsAsked + 1,
    stageName,
    runtime.currentDifficulty,
    allSkills,
    structured,
  );

  const newSkills = { ...runtime.skills };
  for (const skill of analysis.skillsMentioned) {
    if (!newSkills[skill]) {
      newSkills[skill] = {
        confidence: 0,
        verified: false,
        evidence: [],
        questionsAsked: 0,
        coverage: 0,
      };
    }
    const rec = newSkills[skill];
    rec.questionsAsked += 1;
    rec.evidence.push({
      turn: record.turn,
      question,
      evidence: analysis.evidenceStatements[0] || answer.substring(0, 100),
      score: analysis.answerScore,
    });
    const avgScore = rec.evidence.reduce((s, e) => s + e.score, 0) / rec.evidence.length;
    rec.confidence = Math.min(1.0, avgScore / 10);
    rec.coverage = Math.min(100, (rec.coverage || 0) + 35);
    if (rec.confidence >= 0.65 && rec.questionsAsked >= 1) {
      rec.verified = true;
    }
  }

  // Update topic coverage
  const newTopicCoverage = runtime.topicCoverage.map((tc) => {
    if (
      analysis.skillsMentioned.some((s) => s.toLowerCase() === tc.skill.toLowerCase()) ||
      (structured?.skillTarget && structured.skillTarget.toLowerCase() === tc.skill.toLowerCase())
    ) {
      return {
        ...tc,
        covered: true,
        score: Math.max(tc.score, analysis.answerScore),
        turn: record.turn,
      };
    }
    return tc;
  });

  // Update knowledge graph
  const newKG = [...runtime.knowledgeGraph];
  for (const node of analysis.knowledgeNodes) {
    if (!newKG.some((n) => n.entity.toLowerCase() === node.entity.toLowerCase())) {
      newKG.push(node);
    }
  }

  // Update stage questions asked
  const newStages = runtime.stages.map((s, idx) => {
    if (idx === runtime.currentStageIndex) {
      return {
        ...s,
        questionsAsked: s.questionsAsked + 1,
        skillsVerified: Array.from(new Set([...s.skillsVerified, ...record.skillsVerified])),
      };
    }
    return s;
  });

  // Check stress signals
  let stressCounter = runtime.stressCounter || 0;
  const speech = analyzeSpeech(answer);
  if (
    speech.wordCount < ENGINE_CONFIG.stress.shortAnswerWordLimit ||
    speech.fillerCount > ENGINE_CONFIG.stress.maxFillersAllowed ||
    analysis.weaknessesDetected.length > 0
  ) {
    stressCounter += 1;
  } else {
    stressCounter = Math.max(0, stressCounter - 1);
  }

  let updatedRuntime: InterviewRuntime = {
    ...runtime,
    skills: newSkills,
    topicCoverage: newTopicCoverage,
    knowledgeGraph: newKG,
    stages: newStages,
    totalQuestionsAsked: runtime.totalQuestionsAsked + 1,
    performanceHistory: [...runtime.performanceHistory, record],
    stressCounter,
  };

  if (stressCounter >= ENGINE_CONFIG.stress.triggerCounterLimit) {
    console.warn(
      `[PerformanceEvaluator] Candidate stress triggered (counter=${stressCounter}). Downgrading difficulty.`,
    );
    updatedRuntime = applyStressDowngrade(updatedRuntime);
  }

  return { updatedRuntime, analysis, record };
}
