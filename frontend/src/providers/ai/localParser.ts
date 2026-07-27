// src/providers/ai/localParser.ts
import {
  AIProvider,
  ResumeParseResult,
  GeneratedQuestion,
  AssessmentEvaluationResult,
} from "./aiProvider";

export class LocalParser implements AIProvider {
  async parseResume(resumeText: string, jobRequirements: string): Promise<ResumeParseResult> {
    const text = resumeText.toLowerCase();
    const reqs = jobRequirements
      .toLowerCase()
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);

    // Extract matched skills
    const matchedSkills: string[] = [];
    const missingSkills: string[] = [];

    const commonSkills = [
      "react",
      "node",
      "typescript",
      "javascript",
      "postgresql",
      "sql",
      "git",
      "rest apis",
      "figma",
      "agile",
      "scrum",
      "product management",
      "tableau",
      "aws",
      "docker",
      "kubernetes",
      "terraform",
      "python",
      "devops",
      "ci/cd",
    ];

    commonSkills.forEach((skill) => {
      const isRequired = reqs.some((r) => r.includes(skill) || skill.includes(r));
      const hasSkill = text.includes(skill);

      if (hasSkill) {
        matchedSkills.push(skill.toUpperCase());
      } else if (isRequired) {
        missingSkills.push(skill.toUpperCase());
      }
    });

    // Default missing skills if requirements are specific
    reqs.forEach((req) => {
      const normalized = req.replace(/[^a-zA-Z0-9\s]/g, "");
      if (
        normalized.length > 2 &&
        !text.includes(normalized) &&
        !missingSkills.includes(req.toUpperCase())
      ) {
        missingSkills.push(req.toUpperCase());
      }
    });

    const skillsCount = matchedSkills.length;
    const missingCount = missingSkills.length;
    const totalSkillsEvaluated = skillsCount + missingCount || 1;
    const skillsMatchPct = Math.min(100, Math.round((skillsCount / totalSkillsEvaluated) * 100));

    // Experience detection heuristics
    let years = 1;
    const expMatches = text.match(/(\d+)\+?\s*years?/i) || text.match(/(\d+)\s*yrs?/i);
    if (expMatches && expMatches[1]) {
      years = parseInt(expMatches[1], 10);
    }

    const experienceMatchPct = years >= 5 ? 95 : years >= 3 ? 80 : years >= 1 ? 60 : 40;

    // ATS Score calculation
    const atsScore = Math.round(skillsMatchPct * 0.6 + experienceMatchPct * 0.4);

    // Summary & Strengths
    const strengths = [
      `Demonstrated capability in ${matchedSkills.slice(0, 3).join(", ") || "core domain skills"}.`,
      years > 1
        ? `Possesses ${years} years of professional industry experience.`
        : "Eager and qualified entry-level profile.",
    ];
    if (
      text.includes("degree") ||
      text.includes("bachelor") ||
      text.includes("master") ||
      text.includes("b.tech")
    ) {
      strengths.push("Possesses relevant academic background/engineering degree.");
    }

    const weaknesses = [];
    if (missingSkills.length > 0) {
      weaknesses.push(
        `Lacks highlighted familiarity with ${missingSkills.slice(0, 3).join(", ")}.`,
      );
    }
    if (years < 3) {
      weaknesses.push("Relatively short professional experience history.");
    }

    const summary = `The candidate shows a ${atsScore >= 80 ? "strong" : atsScore >= 60 ? "moderate" : "basic"} alignment with the job requirements. They have demonstrated skills in ${matchedSkills.slice(0, 4).join(", ") || "general software workflows"} with an estimated ${years} year(s) of experience.`;

    let recommendation = "Hold";
    if (atsScore >= 80) recommendation = "Shortlist / Strong Hire";
    else if (atsScore >= 60) recommendation = "Proceed to Assessment";
    else recommendation = "Reject";

    return {
      atsScore,
      skillsMatchPct,
      experienceMatchPct,
      missingSkills,
      strengths,
      weaknesses,
      summary,
      recommendation,
    };
  }

  async generateAssessment(
    jobRole: string,
    jobRequirements: string,
    candidateSkills: string,
  ): Promise<GeneratedQuestion[]> {
    return [
      {
        type: "subjective",
        difficulty: "Easy",
        question: `Based on your experience with ${candidateSkills || "various tools"}, how do you ensure code quality when working as a ${jobRole}?`,
        evaluation_criteria: "Mentions testing, code reviews, and basic static analysis.",
        points: 20,
      },
      {
        type: "subjective",
        difficulty: "Easy",
        question: `Explain a core concept from ${jobRequirements.split(",")[0] || "your main skill"} to a non-technical stakeholder.`,
        evaluation_criteria: "Clear, jargon-free explanation.",
        points: 20,
      },
      {
        type: "subjective",
        difficulty: "Medium",
        question: `Describe a challenging bug you faced related to ${jobRole} and how you resolved it.`,
        evaluation_criteria: "Structured debugging approach, logical resolution.",
        points: 20,
      },
      {
        type: "coding",
        difficulty: "Medium",
        question: `Write a small function or script that demonstrates a best practice in ${jobRequirements.split(",")[0] || "your main stack"}.`,
        evaluation_criteria: "Clean syntax, handles edge cases.",
        points: 20,
      },
      {
        type: "subjective",
        difficulty: "Hard",
        question: `Design a scalable architecture for a high-traffic feature relevant to a ${jobRole}. What are the bottlenecks?`,
        evaluation_criteria: "Mentions caching, load balancing, database optimization.",
        points: 20,
      },
    ];
  }

  async evaluateAssessment(
    questionText: string,
    criteria: string,
    candidateAnswer: string,
  ): Promise<AssessmentEvaluationResult> {
    const wordCount = candidateAnswer.split(/\s+/).filter(Boolean).length;
    let score = 0;
    let feedback = "";

    if (wordCount < 10) {
      score = 5;
      feedback = "Answer is too brief to fully evaluate.";
    } else if (wordCount > 50) {
      score = 18;
      feedback = "Detailed and well-structured response.";
    } else {
      score = 12;
      feedback = "Good answer, but could use more depth and examples.";
    }

    return {
      score,
      feedback,
      strengths: ["Clear communication", "Relevance"],
      weaknesses: wordCount < 20 ? ["Lack of detail"] : [],
      improvement_suggestion: "Provide more concrete examples from past experience.",
    };
  }
}
