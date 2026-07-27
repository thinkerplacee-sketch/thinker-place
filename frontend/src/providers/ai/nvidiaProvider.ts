// src/providers/ai/nvidiaProvider.ts
import {
  AIProvider,
  ResumeParseResult,
  GeneratedQuestion,
  AssessmentEvaluationResult,
} from "./aiProvider";

import { createServerFn } from "@tanstack/react-start";

const callNvidiaProviderServer = createServerFn({ method: "POST" })
  .validator((data: { apiKey: string; prompt: string; model: string }) => data)
  .handler(async ({ data }) => {
    const { apiKey, prompt, model } = data;
    const url = "https://integrate.api.nvidia.com/v1/chat/completions";
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: "system",
            content:
              "You are an enterprise AI assistant specialized in HR recruitment, resume parsing, assessment generation, and candidate answer evaluation. You MUST return strictly valid JSON when requested.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.2,
        top_p: 0.95,
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`NVIDIA API HTTP ${response.status}: ${errText}`);
    }

    const resData = await response.json();
    return resData.choices?.[0]?.message?.content || "";
  });

export class NvidiaProvider implements AIProvider {
  private apiKey: string =
    import.meta.env.VITE_NVIDIA_API_KEY ||
    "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";
  private model: string = "nvidia/nemotron-3-ultra-550b-a55b";

  private async callNemotron(prompt: string): Promise<string> {
    try {
      return await callNvidiaProviderServer({
        data: { apiKey: this.apiKey, prompt, model: this.model },
      });
    } catch (err) {
      console.error("[NVIDIA AI] Network or API error:", err);
      throw err;
    }
  }

  async parseResume(resumeText: string, jobRequirements: string): Promise<ResumeParseResult> {
    const prompt = `Parse the following resume text against the job requirements.
STRICTLY return ONLY a valid JSON object matching this schema:
{
  "atsScore": <number 0-100>,
  "skillsMatchPct": <number 0-100>,
  "experienceMatchPct": <number 0-100>,
  "missingSkills": ["skill1", "skill2"],
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1"],
  "summary": "Detailed professional evaluation summary",
  "recommendation": "Strong Match" | "Moderate Match" | "Low Match"
}

Job Requirements:
${jobRequirements}

Resume Text:
${resumeText.substring(0, 12000)}`;

    try {
      const rawResponse = await this.callNemotron(prompt);
      const cleaned = rawResponse
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();
      return JSON.parse(cleaned) as ResumeParseResult;
    } catch (e) {
      console.warn("[NVIDIA AI] Resume parse fallback to local parser:", e);
      const { LocalParser } = await import("./localParser");
      return new LocalParser().parseResume(resumeText, jobRequirements);
    }
  }

  async generateAssessment(
    jobRole: string,
    jobRequirements: string,
    candidateSkills: string,
  ): Promise<GeneratedQuestion[]> {
    const prompt = `Generate 5 high-quality technical assessment questions for position "${jobRole}".
Requirements: ${jobRequirements}
Candidate Skills: ${candidateSkills}

STRICTLY return ONLY a valid JSON array matching this schema:
[
  {
    "question": "Clear, specific question text",
    "type": "subjective" | "coding",
    "difficulty": "Easy" | "Medium" | "Hard",
    "evaluation_criteria": "Key criteria required for full points",
    "points": 20
  }
]`;

    try {
      const rawResponse = await this.callNemotron(prompt);
      const cleaned = rawResponse
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();
      return JSON.parse(cleaned) as GeneratedQuestion[];
    } catch (e) {
      console.warn("[NVIDIA AI] Generate assessment fallback to local parser:", e);
      const { LocalParser } = await import("./localParser");
      return new LocalParser().generateAssessment(jobRole, jobRequirements, candidateSkills);
    }
  }

  async evaluateAssessment(
    questionText: string,
    criteria: string,
    candidateAnswer: string,
  ): Promise<AssessmentEvaluationResult> {
    const prompt = `Evaluate the candidate's answer for the technical assessment question.
Question: ${questionText}
Expected Criteria: ${criteria}
Candidate Submitted Answer: ${candidateAnswer || "No answer provided"}

STRICTLY return ONLY a valid JSON object matching this schema:
{
  "score": <number from 0 to 20 based on technical accuracy and completeness>,
  "feedback": "Detailed constructive evaluation feedback for the answer",
  "strengths": ["strength point 1"],
  "weaknesses": ["weakness point 1"],
  "improvement_suggestion": "Actionable suggestion for improvement"
}`;

    try {
      const rawResponse = await this.callNemotron(prompt);
      const cleaned = rawResponse
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();
      return JSON.parse(cleaned) as AssessmentEvaluationResult;
    } catch (e) {
      console.warn("[NVIDIA AI] Evaluate assessment fallback to local parser:", e);
      const { LocalParser } = await import("./localParser");
      return new LocalParser().evaluateAssessment(questionText, criteria, candidateAnswer);
    }
  }
}

export default NvidiaProvider;
