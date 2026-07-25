// src/services/resumeAIService.ts
import { supabase } from "@/lib/supabaseClient";
import { AIProviderFactory } from "@/providers/ai/aiProvider";
import { LocalParser } from "@/providers/ai/localParser";
import { OpenAIProvider } from "@/providers/ai/openaiProvider";
import { ClaudeProvider } from "@/providers/ai/claudeProvider";
import { ApiError } from "@/utils/errors";
import { auditService } from "./auditService";
import { isPlaceholderMode, localDB } from "./localDatabase";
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
    if (isPlaceholderMode()) {
      const analyses = localDB.getTable("thinker_place_resume_ai_analyses");
      const found = analyses.find((a: any) => a.resume_id === resumeId);
      return found || null;
    }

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

    if (isPlaceholderMode()) {
      const resumes = localDB.getTable("thinker_place_resumes");
      const resume = resumes.find((r: any) => r.id === resumeId);
      if (!resume) {
        throw new ApiError("Resume text content not found in local store.");
      }
      parsedText = resume.parsed_text || "Resume details";
      applicationId = resume.application_id;

      const jobs = localDB.getTable("thinker_place_jobs");
      const job = jobs.find((j: any) => j.id === jobId);
      if (job && job.requirements) {
        jobRequirements = job.requirements;
      }
    } else {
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
    }

    // 3. Resolve active AI Provider
    let providerName = "Nvidia";
    try {
      if (!isPlaceholderMode()) {
        const { data: aiSettings } = await supabase
          .from("settings")
          .select("value")
          .eq("key", "ai_config")
          .maybeSingle();
        if (aiSettings?.value?.provider) {
          providerName = aiSettings.value.provider;
        }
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

    if (isPlaceholderMode()) {
      const analyses = localDB.getTable("thinker_place_resume_ai_analyses");
      const existingIndex = analyses.findIndex((a: any) => a.resume_id === resumeId);

      const record: ResumeAIAnalysisData = {
        id: existingIndex !== -1 ? analyses[existingIndex].id : "anl-" + Math.random().toString(36).substring(7),
        ...analysisPayload,
        created_at: new Date().toISOString()
      };

      if (existingIndex !== -1) {
        analyses[existingIndex] = record;
      } else {
        analyses.push(record);
      }
      localDB.saveTable("thinker_place_resume_ai_analyses", analyses);
      savedAnalysis = record;

      if (applicationId) {
        await applicationService.updateAtsScore(applicationId, result.atsScore);
      }
    } else {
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
        if (updateErr || !data) throw new ApiError(updateErr?.message || "Could not update analysis.");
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
            status: "Screening"
          })
          .eq("id", applicationId);

        if (appUpdateErr) {
          console.warn("Workflow automation warning: Could not auto-progress application status.", appUpdateErr.message);
        }
      }
    }

    // Trigger Audit Log
    await auditService.logAction("Resume Analysis", {
      resumeId,
      atsScore: result.atsScore,
      recommendation: result.recommendation,
      applicationId
    });

    return savedAnalysis as ResumeAIAnalysisData;
  }
};
