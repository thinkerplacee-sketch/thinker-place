// src/services/applicationService.ts
import { supabase } from "@/lib/supabaseClient";
import { ApplicationStatusType } from "@/constants";
import { ApiError } from "@/utils/errors";

export interface ApplicationData {
  id: string;
  candidate_id: string;
  job_id: string;
  status: ApplicationStatusType;
  ats_score: number;
  resume_url?: string | null;
  answers?: any;
  created_at: string;
  updated_at: string;
  profiles?: {
    name: string | null;
    email: string;
    avatar_url: string | null;
  };
  jobs?: {
    title: string;
    department: string;
    location: string;
  };
}

export const applicationService = {
  async getApplications(filters?: {
    jobId?: string;
    candidateId?: string;
    status?: ApplicationStatusType;
  }): Promise<ApplicationData[]> {
    let query = supabase.from("applications").select(`
        *,
        profiles:candidate_id(name, email, avatar_url),
        jobs:job_id(title, department, location)
      `);

    if (filters?.jobId) query = query.eq("job_id", filters.jobId);
    if (filters?.candidateId) query = query.eq("candidate_id", filters.candidateId);
    if (filters?.status) query = query.eq("status", filters.status);

    const { data, error } = await query.order("created_at", { ascending: false });
    if (error) {
      throw new ApiError(error.message);
    }
    return data as any[] as ApplicationData[];
  },

  async getApplicationById(id: string): Promise<ApplicationData> {
    const { data, error } = await supabase
      .from("applications")
      .select(
        `
        *,
        profiles:candidate_id(name, email, avatar_url),
        jobs:job_id(title, department, location)
      `,
      )
      .eq("id", id)
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Application not found.");
    }
    return data as any as ApplicationData;
  },

  async createApplication(
    candidateId: string,
    jobId: string,
    extraData?: { resumeUrl?: string | null; answers?: any },
  ): Promise<ApplicationData> {
    // 1. Business Rule: Check for duplicate active applications to the same job
    const { data: existing } = await supabase
      .from("applications")
      .select("id")
      .eq("candidate_id", candidateId)
      .eq("job_id", jobId)
      .maybeSingle();

    if (existing) {
      throw new ApiError("You have already applied for this job posting.");
    }

    const { data, error } = await supabase
      .from("applications")
      .insert([
        {
          candidate_id: candidateId,
          job_id: jobId,
          status: "Applied",
          resume_url: extraData?.resumeUrl || null,
          answers: extraData?.answers || null,
        },
      ])
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Could not submit application.");
    }

    return data as ApplicationData;
  },

  async updateApplicationStatus(
    id: string,
    status: ApplicationStatusType,
  ): Promise<ApplicationData> {
    const { data, error } = await supabase
      .from("applications")
      .update({ status })
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Could not update application status.");
    }
    return data as ApplicationData;
  },

  async updateAtsScore(id: string, atsScore: number): Promise<ApplicationData> {
    if (atsScore < 0 || atsScore > 100) {
      throw new ApiError("ATS score must be between 0 and 100.");
    }

    const { data, error } = await supabase
      .from("applications")
      .update({ ats_score: atsScore })
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Could not update ATS score.");
    }
    return data as ApplicationData;
  },
};
