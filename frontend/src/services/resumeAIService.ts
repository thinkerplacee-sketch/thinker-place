// src/services/resumeAIService.ts
import { supabase } from "@/lib/supabaseClient";
import { AIProviderFactory } from "@/providers/ai/aiProvider";
import { LocalParser } from "@/providers/ai/localParser";
import { OpenAIProvider } from "@/providers/ai/openaiProvider";
import { ClaudeProvider } from "@/providers/ai/claudeProvider";
import { ApiError } from "@/utils/errors";
import { auditService } from "./auditService";
import { applicationService } from "./applicationService";

export interface ResumeAIAnalysisData {
  id: string;
  resume_id: string;
  ats_score: number;
  skills_match_pct: number;
  experience_match_pct: number;
  missing_skills: string[];
  strengths: string[];
  weaknesses: string[];
  summary: string;
  recommendation: string;
  created_at: string;
}

export const resumeAIService = {
  async getAnalysisByResumeId(resumeId: string): Promise<ResumeAIAnalysisData | null> {
    const { data, error } = await supabase
      .from("resume_ai_analyses")
      .select("*")
      .eq("resume_id", resumeId)
      .maybeSingle();

    if (error) {
      throw new ApiError(error.message);
    }
    return data as ResumeAIAnalysisData | null;
  },

  async analyzeResume(resumeId: string, jobId: string): Promise<ResumeAIAnalysisData> {
    let parsedText = "Resume details";
    let applicationId = "";
    let jobRequirements = "React, Node.js, JavaScript, TypeScript, SQL";

    // 1. Fetch Resume parsed text
    const { data: resume, error: resumeErr } = await supabase
      .from("resumes")
      .select("*")
      .eq("id", resumeId)
      .single();

    if (resumeErr || !resume) {
      throw new ApiError("Resume text content not found.");
    }
    parsedText = resume.parsed_text || "Resume details";
    applicationId = resume.application_id;

    // 2. Fetch Job requirements
    const { data: job, error: jobErr } = await supabase
      .from("jobs")
      .select("requirements")
      .eq("id", jobId)
      .single();

    if (jobErr || !job) {
      throw new ApiError("Job requirements not found.");
    }
    jobRequirements = job.requirements;

    // 3. Resolve active AI Provider
    let providerName = "Nvidia";
    try {
      const { data: aiSettings } = await supabase
        .from("settings")
        .select("value")
        .eq("key", "ai_config")
        .maybeSingle();
      if (aiSettings?.value?.provider) {
        providerName = aiSettings.value.provider;
      }
    } catch (e) {
      console.warn("AI settings fetch failed, using default LocalParser strategy.");
    }

    const provider = AIProviderFactory.getProvider(providerName);
    const result = await provider.parseResume(parsedText, jobRequirements);

    const analysisPayload = {
      resume_id: resumeId,
      ats_score: result.atsScore,
      skills_match_pct: result.skillsMatchPct,
      experience_match_pct: result.experienceMatchPct,
      missing_skills: result.missingSkills,
      strengths: result.strengths,
      weaknesses: result.weaknesses,
      summary: result.summary,
      recommendation: result.recommendation,
    };

    let savedAnalysis: any;

    const { data: existing } = await supabase
      .from("resume_ai_analyses")
      .select("id")
      .eq("resume_id", resumeId)
      .maybeSingle();

    if (existing) {
      const { data, error: updateErr } = await supabase
        .from("resume_ai_analyses")
        .update(analysisPayload)
        .eq("id", existing.id)
        .select()
        .single();
      if (updateErr || !data)
        throw new ApiError(updateErr?.message || "Could not update analysis.");
      savedAnalysis = data;
    } else {
      const { data, error: insertErr } = await supabase
        .from("resume_ai_analyses")
        .insert([analysisPayload])
        .select()
        .single();
      if (insertErr || !data) throw new ApiError(insertErr?.message || "Could not save analysis.");
      savedAnalysis = data;
    }

    // Sync ATS Score on Application record and update stage to 'Screening'
    if (applicationId) {
      const { error: appUpdateErr } = await supabase
        .from("applications")
        .update({
          ats_score: result.atsScore,
          status: "Screening",
        })
        .eq("id", applicationId);

      if (appUpdateErr) {
        console.warn(
          "Workflow automation warning: Could not auto-progress application status.",
          appUpdateErr.message,
        );
      }
    }

    // Trigger Audit Log
    try {
      await auditService.logAction("Resume Analysis", {
        resumeId,
        atsScore: result.atsScore,
        recommendation: result.recommendation,
        applicationId,
      });
    } catch (e) {
      console.warn("Failed to audit log Resume Analysis", e);
    }

    return savedAnalysis as ResumeAIAnalysisData;
  },
};
