// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — Engine 4: Memory Manager (Token Optimization)
// ═══════════════════════════════════════════════════════════════════════════════

import { InterviewRuntime, InterviewMessage } from "../models/interview.types";

export function buildCandidateSummary(runtime: InterviewRuntime): string {
  if (runtime.totalQuestionsAsked === 0) {
    return "No interview turns completed yet. Initializing conversation memory.";
  }

  const verifiedSkills = Object.entries(runtime.skills)
    .filter(([_, record]) => record.verified)
    .map(([name]) => name);

  const weakSkills = Object.entries(runtime.skills)
    .filter(
      ([_, record]) => !record.verified && record.questionsAsked > 0 && record.confidence < 0.5,
    )
    .map(([name]) => name);

  const projectsAndCompanies = runtime.knowledgeGraph
    .filter((n) => n.type === "project" || n.type === "company" || n.type === "achievement")
    .map((n) => `${n.entity} (${n.type})`)
    .slice(-5);

  const coveredSubTopics = runtime.topicCoverage
    .filter((tc) => tc.covered)
    .map((tc) => `${tc.skill}:${tc.subTopic} (score ${tc.score}/10)`)
    .slice(-8);

  const lines = [
    `=== CANDIDATE LIVING MEMORY SUMMARY (Turn ${runtime.totalQuestionsAsked}) ===`,
    `• Verified Strong Skills: ${verifiedSkills.length > 0 ? verifiedSkills.join(", ") : "None verified yet"}`,
    `• Weak / Borderline Skills: ${weakSkills.length > 0 ? weakSkills.join(", ") : "None detected"}`,
    `• Key Entities / Projects Mentioned: ${projectsAndCompanies.length > 0 ? projectsAndCompanies.join(", ") : "None yet"}`,
    `• Recently Evaluated Topics: ${coveredSubTopics.length > 0 ? coveredSubTopics.join("; ") : "None yet"}`,
    `• Current Performance Trajectory: ${runtime.performanceTrajectory.toUpperCase()}`,
  ];

  return lines.join("\n");
}

export function getRecentConversation(
  messages: InterviewMessage[],
  maxTurns = 6,
): InterviewMessage[] {
  if (!messages || messages.length === 0) return [];

  // Filter out system messages first, keep only user and assistant
  const conversational = messages.filter((m) => m.role !== "system");

  // Keep the most recent `maxTurns * 2` messages (user + assistant pairs)
  const maxMessages = maxTurns * 2;
  if (conversational.length <= maxMessages) {
    return conversational;
  }

  return conversational.slice(-maxMessages);
}
