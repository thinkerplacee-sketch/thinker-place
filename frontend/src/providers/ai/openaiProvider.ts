// src/providers/ai/openaiProvider.ts
import {
  AIProvider,
  ResumeParseResult,
  GeneratedQuestion,
  AssessmentEvaluationResult,
} from "./aiProvider";
import { NvidiaProvider } from "./nvidiaProvider";

export class OpenAIProvider implements AIProvider {
  private nvidia = new NvidiaProvider();

  parseResume(resumeText: string, jobRequirements: string): Promise<ResumeParseResult> {
    return this.nvidia.parseResume(resumeText, jobRequirements);
  }

  generateAssessment(
    jobRole: string,
    jobRequirements: string,
    candidateSkills: string,
  ): Promise<GeneratedQuestion[]> {
    return this.nvidia.generateAssessment(jobRole, jobRequirements, candidateSkills);
  }

  evaluateAssessment(
    questionText: string,
    criteria: string,
    candidateAnswer: string,
  ): Promise<AssessmentEvaluationResult> {
    return this.nvidia.evaluateAssessment(questionText, criteria, candidateAnswer);
  }
}
export default OpenAIProvider;
