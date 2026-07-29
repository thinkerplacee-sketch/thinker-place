// src/services/resumeService.ts
import { supabase } from "@/lib/supabaseClient";
import { storageService } from "./storageService";
import { ApiError } from "@/utils/errors";
import { auditService } from "./auditService";
import { backgroundQueue } from "@/utils/backgroundQueue";
import { resumeAIService } from "./resumeAIService";
import { extractTextFromFile } from "@/utils/fileParser";
import { isPlaceholderMode, localDB } from "./localDatabase";

export interface ResumeData {
  id: string;
  application_id: string;
  file_path: string;
  parsed_text: string | null;
  created_at: string;
}

export const resumeService = {
  async getResumeByApplicationId(applicationId: string): Promise<ResumeData | null> {
    if (isPlaceholderMode()) {
      const resumes = localDB.getTable("thinker_place_resumes");
      const resume = resumes.find((r: any) => r.application_id === applicationId);
      return resume || null;
    }

    const { data, error } = await supabase
      .from("resumes")
      .select("*")
      .eq("application_id", applicationId)
      .maybeSingle();

    if (error) {
      throw new ApiError(error.message);
    }
    return data as ResumeData | null;
  },

  async uploadResume(applicationId: string, file: File): Promise<ResumeData> {
    const webhookUrl = import.meta.env.VITE_GOOGLE_DRIVE_WEBHOOK_URL;
    let filePath = file.name;

    if (webhookUrl) {
      // Convert file to base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
          const result = reader.result as string;
          // remove data:application/pdf;base64, prefix
          resolve(result.split(",")[1]);
        };
        reader.onerror = error => reject(error);
      });

      try {
        const res = await fetch(webhookUrl, {
          method: "POST",
          body: JSON.stringify({
            fileName: `${applicationId}_${file.name}`,
            mimeType: file.type,
            base64Data
          })
        });
        const json = await res.json();
        if (json.success) {
          filePath = json.url;
        } else {
          console.error("Google Drive Upload failed:", json.error);
        }
      } catch (err) {
        console.error("Google Drive Webhook Error:", err);
      }
    } else {
      console.warn("No Google Drive webhook configured. Skipping actual upload.");
    }

    // Extract real text from file
    let parsedText = `Parsed resume text content for ${file.name}`;
    try {
      const extracted = await extractTextFromFile(file);
      if (extracted && extracted.trim().length > 0) {
        parsedText = extracted.trim();
      }
    } catch (err) {
      console.warn("Could not extract text from uploaded file, falling back:", err);
    }

    let savedResume: ResumeData;

    if (isPlaceholderMode()) {
      const resumes = localDB.getTable("thinker_place_resumes");
      const existingIndex = resumes.findIndex((r: any) => r.application_id === applicationId);

      const record: ResumeData = {
        id: existingIndex !== -1 ? resumes[existingIndex].id : "res-" + Math.random().toString(36).substring(7),
        application_id: applicationId,
        file_path: filePath,
        parsed_text: parsedText,
        created_at: new Date().toISOString()
      };

      if (existingIndex !== -1) {
        resumes[existingIndex] = record;
      } else {
        resumes.push(record);
      }
      localDB.saveTable("thinker_place_resumes", resumes);
      savedResume = record;
    } else {
      // 2. Register or update in database
      const { data: existing } = await supabase
        .from("resumes")
        .select("id, file_path")
        .eq("application_id", applicationId)
        .maybeSingle();

      if (existing) {
        const { data, error: updateError } = await supabase
          .from("resumes")
          .update({ file_path: filePath, parsed_text: parsedText })
          .eq("id", existing.id)
          .select()
          .single();

        if (updateError || !data) {
          throw new ApiError(updateError?.message || "Could not update database record.");
        }
        savedResume = data as ResumeData;
      } else {
        const { data, error: insertError } = await supabase
          .from("resumes")
          .insert([{
            application_id: applicationId,
            file_path: filePath,
            parsed_text: parsedText
          }])
          .select()
          .single();

        if (insertError || !data) {
          throw new ApiError(insertError?.message || "Could not create database record.");
        }
        savedResume = data as ResumeData;
      }
    }

    // Trigger Audit Log
    await auditService.logAction("Resume Upload", { applicationId, fileName: file.name, resumeId: savedResume.id });

    // 3. Auto AI Scanning
    try {
      let jobId = "";
      if (isPlaceholderMode()) {
        const apps = localDB.getTable("thinker_place_applications");
        const app = apps.find((a: any) => a.id === applicationId);
        if (app) jobId = app.job_id;
      } else {
        const { data: app } = await supabase
          .from("applications")
          .select("job_id")
          .eq("id", applicationId)
          .single();
        if (app) jobId = app.job_id;
      }

      if (jobId) {
        await resumeAIService.analyzeResume(savedResume.id, jobId);
      }
    } catch (e) {
      console.error("AI Analysis failed to trigger automatically:", e);
    }

    return savedResume;
  },

  async getResumeSignedUrl(filePath: string): Promise<string> {
    return storageService.getSignedUrl("resume", filePath);
  },

  async deleteResume(applicationId: string): Promise<void> {
    const resume = await this.getResumeByApplicationId(applicationId);
    if (!resume) return;

    // Remove from storage bucket
    try {
      await storageService.deleteFile("resume", resume.file_path);
    } catch (e) {
      console.warn("Storage deletion warning:", e);
    }

    // Remove from database
    const { error: dbError } = await supabase
      .from("resumes")
      .delete()
      .eq("id", resume.id);

    if (dbError) {
      throw new ApiError(dbError.message);
    }

    // Trigger Audit Log
    await auditService.logAction("Resume Deletion", { applicationId, resumeId: resume.id });
  }
};
export default resumeService;
