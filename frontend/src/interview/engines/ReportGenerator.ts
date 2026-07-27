// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — Engine 7: Report Generator
// ═══════════════════════════════════════════════════════════════════════════════

import {
  InterviewBlueprint,
  InterviewRuntime,
  AIInterviewEvaluation,
  HRDecisionReport,
} from "../models/interview.types";
import { evaluateHiringDecision } from "./DecisionEngine";

export async function generateFinalReport(
  blueprint: InterviewBlueprint,
  runtime: InterviewRuntime,
  generateTextFn?: (system: string, user: string) => Promise<string>,
): Promise<{ closingText: string; evaluation: AIInterviewEvaluation }> {
  const firstName = blueprint.candidateName.trim().split(" ")[0] || "Candidate";
  const verified = Object.entries(runtime.skills).filter(([_, r]) => r.verified);
  const verifiedNames = verified.map(([n]) => n);
  const missing = blueprint.skills
    .filter((s) => s.priority === "required" && !verifiedNames.includes(s.name))
    .map((s) => s.name);
  const weak = Object.entries(runtime.skills)
    .filter(([_, r]) => !r.verified && r.questionsAsked > 0 && r.confidence < 0.4)
    .map(([n]) => n);

  const history = runtime.performanceHistory;
  const avgScore =
    history.length > 0 ? history.reduce((s, p) => s + p.answerScore, 0) / history.length : 5;
  const avgConfidence =
    history.length > 0 ? history.reduce((s, p) => s + p.confidence, 0) / history.length : 0.6;

  const overallScore = Math.min(100, Math.max(0, Math.round(avgScore * 10)));
  const completedStages = runtime.stages.filter((s) => s.completed).map((s) => s.name);

  // Invoke Engine 6 (Decision Engine) for structured HR recommendation
  const hrDecisionReport: HRDecisionReport = evaluateHiringDecision(blueprint, runtime);

  // Map Decision Engine recommendation to legacy recommendation schema for UI compatibility
  let recommendation: AIInterviewEvaluation["recommendation"] = "Hold for Review";
  if (hrDecisionReport.recommendation === "Proceed") {
    recommendation = overallScore >= 85 ? "Strong Hire" : "Hire";
  } else if (hrDecisionReport.recommendation === "Reject") {
    recommendation = "Not Recommended";
  } else {
    recommendation = overallScore >= 55 ? "Hold for Review" : "Needs Further Evaluation";
  }

  const resumeAuthenticity: "High" | "Medium" | "Low" =
    runtime.knowledgeGraph.length >= 4 && verified.length >= 3
      ? "High"
      : runtime.knowledgeGraph.length >= 2
        ? "Medium"
        : "Low";

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const concerns: string[] = [];

  for (const [name, record] of verified) {
    strengths.push(
      `${name}: verified with ${record.evidence.length} evidence point${record.evidence.length !== 1 ? "s" : ""} (${Math.round(record.confidence * 100)}% confidence)`,
    );
  }
  for (const perf of history) {
    if (perf.answerScore <= 3)
      weaknesses.push(`Struggled with ${perf.stage} at ${perf.difficulty} level`);
  }
  if (missing.length > 0) concerns.push(`Missing required skills: ${missing.join(", ")}`);
  if (runtime.performanceTrajectory === "declining")
    concerns.push("Performance declined during interview");
  if (hrDecisionReport.reason.includes("[Confidence Escalation]"))
    concerns.push("Low AI evaluation confidence triggered human review escalation");

  let closingText = `Thank you so much for your time today, ${firstName}. You have given us some great insights into your experience. Our team will review your responses and get back to you soon.`;
  let interviewSummary = `${firstName} completed ${runtime.totalQuestionsAsked} questions across ${completedStages.join(", ")}. Verified ${verifiedNames.length} skills. Trajectory: ${runtime.performanceTrajectory}. Recommendation: ${hrDecisionReport.recommendation} (${hrDecisionReport.reason})`;

  if (generateTextFn && history.length > 0) {
    try {
      const customClosing = await generateTextFn(
        "Generate a warm, brief 2-sentence closing statement thanking the candidate. NO MARKDOWN. No scores.",
        `Interview for ${blueprint.role} with ${firstName} ending. ${runtime.totalQuestionsAsked} questions, ${completedStages.length} stages completed. Generate closing.`,
      );
      if (customClosing) closingText = customClosing.replace(/["*]/g, "").trim();

      const customSummary = await generateTextFn(
        "Generate a 2-3 sentence professional interview summary for HR recruiters. No markdown.",
        `Candidate: ${firstName}\nRole: ${blueprint.role}\nQuestions: ${runtime.totalQuestionsAsked}\nVerified: ${verifiedNames.join(", ")}\nWeak: ${weak.join(", ")}\nAvg: ${avgScore.toFixed(1)}/10\nDecision: ${hrDecisionReport.recommendation}`,
      );
      if (customSummary) interviewSummary = customSummary.replace(/["*]/g, "").trim();
    } catch (e) {
      console.warn("[ReportGenerator] Custom text generation fallback:", e);
    }
  }

  const evaluation: AIInterviewEvaluation = {
    overallScore,
    recommendation,
    technical: Math.min(100, Math.round(avgScore * 10 + verifiedNames.length * 2)),
    communication: Math.min(100, Math.round(avgConfidence * 100)),
    leadership: Math.min(100, Math.round(avgScore * 8)),
    analyticalThinking: Math.min(100, Math.round(avgScore * 9)),
    problemSolving: Math.min(100, Math.round(avgScore * 9.5)),
    confidence: Math.min(100, Math.round(avgConfidence * 100)),
    jobMatch: Math.min(
      100,
      Math.round(
        (verifiedNames.length /
          Math.max(blueprint.skills.filter((s) => s.priority === "required").length, 1)) *
          100,
      ),
    ),
    experienceMatch: Math.min(100, Math.round(avgScore * 10)),
    resumeAuthenticity,
    strengths: [...new Set(strengths)].slice(0, 6),
    weaknesses: [...new Set(weaknesses)].slice(0, 5),
    verifiedSkills: verifiedNames,
    missingSkills: missing,
    concerns: [...new Set(concerns)].slice(0, 5),
    interviewSummary,
    nextStepRecommendation:
      hrDecisionReport.recommendation === "Proceed"
        ? `Proceed to Final HR Panel for ${hrDecisionReport.recommendedLevel}`
        : hrDecisionReport.recommendation === "Hold"
          ? "Schedule Technical Deep Dive / Manual Review"
          : "Reject application",
    stagesCompleted: completedStages,
    performanceHistory: runtime.performanceHistory,
    knowledgeGraph: runtime.knowledgeGraph,
    topicCoverage: runtime.topicCoverage,
    hrDecisionReport,
  };

  return { closingText, evaluation };
}
