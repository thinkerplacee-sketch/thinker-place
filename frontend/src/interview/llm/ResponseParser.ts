// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — LLM Response Parser (4-Tier Recovery)
// ═══════════════════════════════════════════════════════════════════════════════

import { StructuredLLMResponse, DifficultyLevel } from "../models/interview.types";
import { cleanSpokenText } from "../utils/speechUtils";

export function parseStructuredResponse(
  raw: string,
  fallbackTopic = { skill: "general", subTopic: "experience" },
  currentDifficulty: DifficultyLevel = "Intermediate",
): StructuredLLMResponse {
  if (!raw || !raw.trim()) {
    return buildFallbackResponse(fallbackTopic, currentDifficulty, "Empty LLM output received");
  }

  // ─── TIER 1: Direct JSON Parse ───
  try {
    const cleaned = raw
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();
    const jsonStr = cleaned.substring(cleaned.indexOf("{"), cleaned.lastIndexOf("}") + 1);
    if (jsonStr) {
      const parsed = JSON.parse(jsonStr);
      if (parsed.question && typeof parsed.question === "string") {
        return normalizeResponse(parsed, currentDifficulty);
      }
    }
  } catch {
    // Proceed to Tier 2
  }

  // ─── TIER 2: Regex Sanitized JSON Parse ───
  try {
    let sanitized = raw
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();
    const firstBrace = sanitized.indexOf("{");
    const lastBrace = sanitized.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      sanitized = sanitized.substring(firstBrace, lastBrace + 1);
      // Remove trailing commas before closing braces/brackets
      sanitized = sanitized.replace(/,\s*([\]}])/g, "$1");
      // Replace unescaped newlines inside strings
      sanitized = sanitized.replace(/\n/g, "\\n");
      const parsed = JSON.parse(sanitized);
      if (parsed.question && typeof parsed.question === "string") {
        console.warn("[ResponseParser] Recovered JSON using Tier 2 sanitization");
        return normalizeResponse(parsed, currentDifficulty);
      }
    }
  } catch {
    // Proceed to Tier 3
  }

  // ─── TIER 3: Heuristic Regex Line Extraction ───
  try {
    const questionMatch =
      raw.match(/"?question"?\s*:\s*"([^"]+)"/i) || raw.match(/question:\s*(.+)/i);
    const reasoningMatch =
      raw.match(/"?reasoning"?\s*:\s*"([^"]+)"/i) || raw.match(/reasoning:\s*(.+)/i);
    const skillMatch =
      raw.match(/"?skillTarget"?\s*:\s*"([^"]+)"/i) || raw.match(/skillTarget:\s*(.+)/i);
    const confMatch = raw.match(/"?confidence"?\s*:\s*([0-9.]+)/i);

    if (questionMatch && questionMatch[1]) {
      console.warn("[ResponseParser] Recovered output using Tier 3 heuristic regex extraction");
      return {
        question: cleanSpokenText(questionMatch[1]),
        reasoning: reasoningMatch ? reasoningMatch[1] : "Extracted via regex heuristics",
        skillTarget: skillMatch ? skillMatch[1] : fallbackTopic.skill,
        difficulty: currentDifficulty,
        expectedEvidence: [fallbackTopic.subTopic],
        followUpStrategy: "Explore practical implementation details",
        confidence: confMatch ? parseFloat(confMatch[1]) : 0.75,
      };
    }
  } catch {
    // Proceed to Tier 4
  }

  // ─── TIER 4: Safe Domain-Specific Fallback Generation ───
  console.error(
    "[ResponseParser] All 3 JSON parse tiers failed. Invoking Tier 4 safe fallback generation. Raw text:",
    raw.substring(0, 200),
  );
  return buildFallbackResponse(
    fallbackTopic,
    currentDifficulty,
    "All parse tiers failed; generated safe fallback",
  );
}

function normalizeResponse(parsed: any, defaultDiff: DifficultyLevel): StructuredLLMResponse {
  return {
    question: cleanSpokenText(parsed.question || ""),
    reasoning: parsed.reasoning || parsed.memorySummary || "",
    skillTarget:
      parsed.skillTarget || (parsed.skillsEvaluated ? parsed.skillsEvaluated[0] : "") || "",
    difficulty: parsed.difficulty || defaultDiff,
    expectedEvidence: parsed.expectedEvidence || parsed.skillsEvaluated || [],
    followUpStrategy: parsed.followUpStrategy || parsed.nextFocus || "",
    stage: parsed.stage,
    category: parsed.category,
    followUp: parsed.followUp,
    skillsEvaluated: parsed.skillsEvaluated,
    memorySummary: parsed.memorySummary,
    nextFocus: parsed.nextFocus,
    interviewProgress: parsed.interviewProgress,
    confidence: typeof parsed.confidence === "number" ? parsed.confidence : 0.85,
  };
}

function buildFallbackResponse(
  topic: { skill: string; subTopic: string },
  difficulty: DifficultyLevel,
  reason: string,
): StructuredLLMResponse {
  return {
    question: `Could you walk me through a real-world project where you applied ${topic.subTopic} within your ${topic.skill} experience, and explain the architectural decisions you made?`,
    reasoning: reason,
    skillTarget: topic.skill,
    difficulty,
    expectedEvidence: [topic.subTopic, "practical examples", "decision rationale"],
    followUpStrategy: "Ask about challenges faced and lessons learned",
    confidence: 0.6,
  };
}
