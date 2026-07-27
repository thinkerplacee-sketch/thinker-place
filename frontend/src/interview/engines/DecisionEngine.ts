// ═══════════════════════════════════════════════════════════════════════════════
// Enterprise AI Interview Platform — Engine 6: Decision Engine
// ═══════════════════════════════════════════════════════════════════════════════

import { InterviewBlueprint, InterviewRuntime, HRDecisionReport } from "../models/interview.types";

export function evaluateHiringDecision(
  blueprint: InterviewBlueprint,
  runtime: InterviewRuntime,
  override?: { recommendation: "Proceed" | "Hold" | "Reject"; reason: string },
): HRDecisionReport {
  // If a recruiter override is present, apply it immediately
  if (override) {
    return {
      recommendation: override.recommendation,
      confidence: 100,
      reason: `[HR Human Override Applied]: ${override.reason}`,
      recommendedLevel: blueprint.role,
      missingSkills: [],
      trainingRecommendation: [],
    };
  }

  const history = runtime.performanceHistory;
  if (history.length === 0) {
    return {
      recommendation: "Hold",
      confidence: 0,
      reason: "No interview turns completed. Cannot formulate a hiring decision.",
      recommendedLevel: blueprint.role,
      missingSkills: blueprint.skills.filter((s) => s.priority === "required").map((s) => s.name),
      trainingRecommendation: ["Complete full technical assessment"],
    };
  }

  // Calculate weighted technical and overall score
  const avgScore = history.reduce((sum, p) => sum + p.answerScore, 0) / history.length;
  const avgConfidence = history.reduce((sum, p) => sum + p.confidence, 0) / history.length;

  const verifiedSkills = Object.entries(runtime.skills)
    .filter(([_, record]) => record.verified)
    .map(([name]) => name);

  const requiredSkills = blueprint.skills.filter((s) => s.priority === "required");
  const missingSkills = requiredSkills
    .filter((s) => !verifiedSkills.some((vs) => vs.toLowerCase() === s.name.toLowerCase()))
    .map((s) => s.name);

  // Determine recommendation based on score, confidence, and missing skills
  let recommendation: "Proceed" | "Hold" | "Reject" = "Proceed";
  let reason =
    "Candidate demonstrated solid domain competency and verified critical technical skills.";
  const trainingRecommendation: string[] = [];

  if (avgScore < 4.5) {
    recommendation = "Reject";
    reason = `Overall answer performance (${avgScore.toFixed(1)}/10) did not meet minimum competency requirements.`;
  } else if (missingSkills.length >= Math.max(2, Math.floor(requiredSkills.length / 2))) {
    recommendation = "Hold";
    reason = `Candidate missed key required skills: ${missingSkills.join(", ")}. Further evaluation recommended.`;
  } else if (avgScore < 6.5) {
    recommendation = "Hold";
    reason = `Borderline performance (${avgScore.toFixed(1)}/10). Demonstrated core awareness but lacked technical depth in follow-ups.`;
  }

  // Confidence calibration check: if LLM evaluation confidence was low, soften recommendation
  if (avgConfidence < 0.6 && recommendation === "Proceed") {
    recommendation = "Hold";
    reason = `[Confidence Escalation]: AI evaluation confidence was low (${(avgConfidence * 100).toFixed(0)}%). Human recruiter review required before proceeding.`;
  }

  // Generate training recommendations for missing or unverified skills
  for (const missing of missingSkills.slice(0, 3)) {
    trainingRecommendation.push(`Advanced onboarding & hands-on mentorship in ${missing}`);
  }
  if (trainingRecommendation.length === 0) {
    trainingRecommendation.push("Standard engineering onboarding and team architecture deep dive");
  }

  // Determine recommended job level
  let recommendedLevel = blueprint.role;
  const isFresher = /fresher|intern|entry|junior|0-1/i.test(blueprint.experienceLevel);
  const isSenior = /senior|lead|principal|architect|5\+|10\+/i.test(blueprint.experienceLevel);

  if (isSenior && avgScore < 7.0 && recommendation === "Proceed") {
    recommendedLevel = `Mid-Level ${blueprint.role.replace(/Senior|Lead|Principal/i, "").trim()}`;
    reason += ` Note: Recommended for mid-level rather than senior due to technical depth scores.`;
  } else if (isFresher && avgScore >= 8.5 && recommendation === "Proceed") {
    recommendedLevel = `Fast-Track ${blueprint.role}`;
  }

  return {
    recommendation,
    confidence: Math.round(avgConfidence * 100),
    reason,
    recommendedLevel,
    missingSkills,
    trainingRecommendation,
  };
}
