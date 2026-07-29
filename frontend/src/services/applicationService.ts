// src/services/applicationService.ts
import { supabase } from "@/lib/supabaseClient";
import { ApplicationStatusType } from "@/constants";
import { ApiError } from "@/utils/errors";
import { isPlaceholderMode, localDB } from "./localDatabase";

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
  async getApplications(filters?: { jobId?: string; candidateId?: string; status?: ApplicationStatusType }): Promise<ApplicationData[]> {
    if (isPlaceholderMode()) {
      let apps = localDB.getTable("thinker_place_applications");
      const profiles = localDB.getTable("thinker_place_profiles");
      const jobs = localDB.getTable("thinker_place_jobs");

      const joined = apps.map((app) => {
        const prof = profiles.find((p) => p.id === app.candidate_id);
        const j = jobs.find((job) => job.id === app.job_id);
        return {
          ...app,
          profiles: prof ? { name: prof.name, email: prof.email, avatar_url: prof.avatar_url || null } : undefined,
          jobs: j ? { title: j.title, department: j.department, location: j.location } : undefined,
        };
      });

      let filtered = joined;
      if (filters?.jobId) filtered = filtered.filter((a) => a.job_id === filters.jobId);
      if (filters?.candidateId) filtered = filtered.filter((a) => a.candidate_id === filters.candidateId);
      if (filters?.status) filtered = filtered.filter((a) => a.status === filters.status);

      return filtered;
    }

    let query = supabase
      .from("applications")
      .select(`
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
    if (isPlaceholderMode()) {
      const apps = await this.getApplications();
      const app = apps.find((a) => a.id === id);
      if (!app) throw new ApiError("Application not found.");
      return app;
    }

    const { data, error } = await supabase
      .from("applications")
      .select(`
        *,
        profiles:candidate_id(name, email, avatar_url),
        jobs:job_id(title, department, location)
      `)
      .eq("id", id)
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Application not found.");
    }
    return data as any as ApplicationData;
  },

  async createApplication(candidateId: string, jobId: string, extraData?: { resumeUrl?: string | null, answers?: any }): Promise<ApplicationData> {
    if (isPlaceholderMode()) {
      const apps = localDB.getTable("thinker_place_applications");
      const existing = apps.find((a) => a.candidate_id === candidateId && a.job_id === jobId);
      if (existing) {
        throw new ApiError("You have already applied for this job posting.");
      }

      const profiles = localDB.getTable("thinker_place_profiles") || [];
      const prof = profiles.find((p: any) => p.id === candidateId);
      const candidateName = prof?.name || prof?.full_name || "Candidate";

      const newApp = {
        id: "app-" + Math.random().toString(36).substring(7),
        candidate_id: candidateId,
        candidate_name: candidateName,
        candidateName: candidateName,
        job_id: jobId,
        status: "Applied" as ApplicationStatusType,
        ats_score: 0,
        resume_url: extraData?.resumeUrl || null,
        answers: extraData?.answers || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      apps.push(newApp);
      localDB.saveTable("thinker_place_applications", apps);
      return newApp;
    }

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
      .insert([{ 
        candidate_id: candidateId, 
        job_id: jobId, 
        status: "Applied",
        resume_url: extraData?.resumeUrl || null,
        answers: extraData?.answers || null
      }])
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Could not submit application.");
    }

    return data as ApplicationData;
  },

  async updateApplicationStatus(id: string, status: ApplicationStatusType): Promise<ApplicationData> {
    if (isPlaceholderMode()) {
      const apps = localDB.getTable("thinker_place_applications");
      const index = apps.findIndex((a) => a.id === id);
      if (index === -1) throw new ApiError("Application not found.");

      apps[index].status = status;
      apps[index].updated_at = new Date().toISOString();
      localDB.saveTable("thinker_place_applications", apps);
      return apps[index];
    }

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

    if (isPlaceholderMode()) {
      const apps = localDB.getTable("thinker_place_applications");
      const index = apps.findIndex((a) => a.id === id);
      if (index === -1) throw new ApiError("Application not found.");

      apps[index].ats_score = atsScore;
      apps[index].updated_at = new Date().toISOString();
      localDB.saveTable("thinker_place_applications", apps);
      return apps[index];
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
  }
};
