// src/providers/ai/aiProvider.ts

import { LocalParser } from "./localParser";
import { OpenAIProvider } from "./openaiProvider";
import { ClaudeProvider } from "./claudeProvider";
import { NvidiaProvider } from "./nvidiaProvider";

export interface ResumeParseResult {
  atsScore: number;
  skillsMatchPct: number;
  experienceMatchPct: number;
  missingSkills: string[];
  strengths: string[];
  weaknesses: string[];
  summary: string;
  recommendation: string;
}

export interface GeneratedQuestion {
  question: string;
  type: "subjective" | "coding";
  difficulty: "Easy" | "Medium" | "Hard";
  evaluation_criteria: string;
  points: number;
}

export interface AssessmentEvaluationResult {
  score: number;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
  improvement_suggestion: string;
}

export interface AIProvider {
  parseResume(resumeText: string, jobRequirements: string): Promise<ResumeParseResult>;
  generateAssessment(
    jobRole: string,
    jobRequirements: string,
    candidateSkills: string,
  ): Promise<GeneratedQuestion[]>;
  evaluateAssessment(
    questionText: string,
    criteria: string,
    candidateAnswer: string,
  ): Promise<AssessmentEvaluationResult>;
}

export class AIProviderFactory {
  private static providers: Record<string, AIProvider> = {};

  static register(name: string, provider: AIProvider) {
    this.providers[name] = provider;
  }

  static getProvider(name: string): AIProvider {
    const provider = this.providers[name];
    if (!provider) {
      // Fallback to Nvidia if requested provider is unavailable
      if (this.providers["Nvidia"]) return this.providers["Nvidia"];
      throw new Error(`AI Provider '${name}' is not registered.`);
    }
    return provider;
  }
}

AIProviderFactory.register("LocalParser", new LocalParser());
AIProviderFactory.register("OpenAI", new OpenAIProvider());
AIProviderFactory.register("Claude", new ClaudeProvider());
AIProviderFactory.register("Nvidia", new NvidiaProvider());
