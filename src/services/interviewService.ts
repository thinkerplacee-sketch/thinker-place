// src/services/interviewService.ts
import { supabase } from "@/lib/supabaseClient";
import { InterviewStatusType } from "@/constants";
import { ApiError } from "@/utils/errors";
import { auditService } from "./auditService";
import { isPlaceholderMode, localDB } from "./localDatabase";

export interface InterviewData {
  id?: string;
  application_id: string;
  type: "HR" | "Technical" | "AI";
  scheduled_at: string;
  meeting_link?: string;
  score?: number | null;
  feedback?: string | null;
  recommendation?: string | null;
  status: InterviewStatusType;
  created_at?: string;
  updated_at?: string;
}

export const interviewService = {
  async getInterviews(filters?: { applicationId?: string; status?: InterviewStatusType }): Promise<InterviewData[]> {
    if (isPlaceholderMode()) {
      let list = localDB.getTable("thinker_place_interviews");
      if (filters?.applicationId) list = list.filter(i => i.application_id === filters.applicationId);
      if (filters?.status) list = list.filter(i => i.status === filters.status);
      return list;
    }
    let query = supabase.from("interviews").select("*");

    if (filters?.applicationId) query = query.eq("application_id", filters.applicationId);
    if (filters?.status) query = query.eq("status", filters.status);

    const { data, error } = await query.order("scheduled_at", { ascending: true });
    if (error) {
      throw new ApiError(error.message);
    }
    return data as InterviewData[];
  },

  async scheduleInterview(interview: Omit<InterviewData, "id" | "created_at" | "updated_at">): Promise<InterviewData> {
    // 1. Generate internal interview room link
    const roomCode = Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
    const meeting_link = interview.meeting_link || `/interview/${roomCode}`;

    if (isPlaceholderMode()) {
      const list = localDB.getTable("thinker_place_interviews") || [];
      const apps = localDB.getTable("thinker_place_applications") || [];
      const profiles = localDB.getTable("thinker_place_profiles") || [];
      const mockUsers = localDB.getTable("thinker_place_mock_users") || [];
      const jobs = localDB.getTable("thinker_place_jobs") || [];
      
      const app = apps.find((a: any) => a.id === interview.application_id);
      let targetProfile = null;
      if (app) {
        targetProfile = profiles.find((p: any) => p.id === app.candidate_id || p.email === app.email)
                     || mockUsers.find((u: any) => u.id === app.candidate_id || u.email === app.email);
      }
      const candidateName = targetProfile?.name || targetProfile?.full_name || app?.candidate_name || app?.full_name || app?.name || (interview as any).candidate_name || "Candidate";
      
      let job = null;
      if (app?.job_id) {
        job = jobs.find((j: any) => j.id === app.job_id);
      }
      if (!job && (interview as any).job_id) {
        job = jobs.find((j: any) => j.id === (interview as any).job_id);
      }

      const resolvedTitle = job?.title || app?.job_title || app?.jobTitle || app?.title || (interview as any).job_title || (interview as any).jobTitle || "Software Engineer";
      const resolvedDept = job?.department || app?.department || (interview as any).department || "Engineering";
      const resolvedExp = job?.experience_level || app?.experience_level || (interview as any).experience_level || "3-5 years";

      const newInterview = {
        ...interview,
        id: "iv-" + Date.now().toString(),
        meeting_link,
        candidate_name: candidateName,
        candidateName: candidateName,
        candidate_id: app?.candidate_id || targetProfile?.id || null,
        job_id: job?.id || app?.job_id || "a8b3d6c7-3b2d-4e5f-8a1b-9c2d3e4f5a6b",
        job_title: resolvedTitle,
        jobTitle: resolvedTitle,
        department: resolvedDept,
        experience_level: resolvedExp,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      list.push(newInterview);
      localDB.saveTable("thinker_place_interviews", list);
      return newInterview;
    }

    const { data, error } = await supabase
      .from("interviews")
      .insert([{ ...interview, meeting_link }])
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Could not schedule interview.");
    }

    // 2. Synchronize Calendar Events (Phase 7/11 Workflow Integration):
    // Retrieve application candidate profile ID to create calendar invite
    try {
      const { data: app } = await supabase
        .from("applications")
        .select("candidate_id, jobs(title)")
        .eq("id", interview.application_id)
        .single();

      if (app) {
        const startAt = new Date(interview.scheduled_at);
        const endAt = new Date(startAt.getTime() + 60 * 60000); // 1 hour default

        await supabase.from("calendar_events").insert([{
          title: `${interview.type} Interview: ${(app.jobs as any)?.title || "Role"}`,
          description: `Meeting link: ${meeting_link}`,
          start_at: startAt.toISOString(),
          end_at: endAt.toISOString(),
          user_id: app.candidate_id,
          interview_id: data.id
        }]);
      }
    } catch (e) {
      console.warn("Calendar syncing warning:", e);
    }

    // Trigger Audit Log
    await auditService.logAction("Interview Schedule", {
      interviewId: data.id,
      applicationId: interview.application_id,
      type: interview.type,
      scheduledAt: interview.scheduled_at
    });

    return data as InterviewData;
  },

  async updateInterviewResult(id: string, result: { score: number; feedback: string; recommendation: string; status?: InterviewStatusType }): Promise<InterviewData> {
    if (isPlaceholderMode()) {
      const list = localDB.getTable("thinker_place_interviews");
      const index = list.findIndex(i => i.id === id);
      if (index === -1) throw new ApiError("Interview not found.");
      list[index] = {
        ...list[index],
        score: result.score,
        feedback: result.feedback,
        recommendation: result.recommendation,
        status: result.status || "Completed",
        updated_at: new Date().toISOString()
      };
      localDB.saveTable("thinker_place_interviews", list);

      // Auto-progress application status to 'Offer' in localDB
      if (result.status === "Completed" || !result.status) {
        const apps = localDB.getTable("thinker_place_applications");
        const appIndex = apps.findIndex(a => a.id === list[index].application_id);
        if (appIndex !== -1) {
          apps[appIndex].status = "Offer";
          localDB.saveTable("thinker_place_applications", apps);
        }
      }

      return list[index];
    }

    const { data, error } = await supabase
      .from("interviews")
      .update({
        score: result.score,
        feedback: result.feedback,
        recommendation: result.recommendation,
        status: result.status || "Completed"
      })
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Failed to update interview evaluation.");
    }

    // Auto-progress application status to 'Offer' in Supabase
    if (result.status === "Completed" || !result.status) {
      const { error: appErr } = await supabase
        .from("applications")
        .update({ status: "Offer" })
        .eq("id", data.application_id);
      if (appErr) {
        console.warn("Could not progress application status to Offer:", appErr.message);
      }
    }

    // Trigger Audit Log
    await auditService.logAction("Interview Feedback", {
      interviewId: id,
      applicationId: data.application_id,
      score: result.score,
      recommendation: recommendationMapping(result.recommendation)
    });

    return data as InterviewData;
  }
};

function recommendationMapping(rec: string): string {
  return rec;
}
