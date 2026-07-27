// src/services/interviewService.ts
import { supabase } from "@/lib/supabaseClient";
import { InterviewStatusType } from "@/constants";
import { ApiError } from "@/utils/errors";
import { auditService } from "./auditService";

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
  async getInterviews(filters?: {
    applicationId?: string;
    status?: InterviewStatusType;
  }): Promise<InterviewData[]> {
    let query = supabase.from("interviews").select("*");

    if (filters?.applicationId) query = query.eq("application_id", filters.applicationId);
    if (filters?.status) query = query.eq("status", filters.status);

    const { data, error } = await query.order("scheduled_at", { ascending: true });
    if (error) {
      throw new ApiError(error.message);
    }
    return data as InterviewData[];
  },

  async scheduleInterview(
    interview: Omit<InterviewData, "id" | "created_at" | "updated_at">,
  ): Promise<InterviewData> {
    // 1. Generate internal interview room link
    const roomCode = Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
    const meeting_link = interview.meeting_link || `/interview/${roomCode}`;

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

        await supabase.from("calendar_events").insert([
          {
            title: `${interview.type} Interview: ${(app.jobs as any)?.title || "Role"}`,
            description: `Meeting link: ${meeting_link}`,
            start_at: startAt.toISOString(),
            end_at: endAt.toISOString(),
            user_id: app.candidate_id,
            interview_id: data.id,
          },
        ]);
      }
    } catch (e) {
      console.warn("Calendar syncing warning:", e);
    }

    // Trigger Audit Log
    try {
      await auditService.logAction("Interview Schedule", {
        interviewId: data.id,
        applicationId: interview.application_id,
        type: interview.type,
        scheduledAt: interview.scheduled_at,
      });
    } catch (e) {
      console.warn("Audit Log warning:", e);
    }

    return data as InterviewData;
  },

  async updateInterviewResult(
    id: string,
    result: {
      score: number;
      feedback: string;
      recommendation: string;
      status?: InterviewStatusType;
    },
  ): Promise<InterviewData> {
    const { data, error } = await supabase
      .from("interviews")
      .update({
        score: result.score,
        feedback: result.feedback,
        recommendation: result.recommendation,
        status: result.status || "Completed",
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
    try {
      await auditService.logAction("Interview Feedback", {
        interviewId: id,
        applicationId: data.application_id,
        score: result.score,
        recommendation: recommendationMapping(result.recommendation),
      });
    } catch (e) {
      console.warn("Audit log warning:", e);
    }

    return data as InterviewData;
  },
};

function recommendationMapping(rec: string): string {
  return rec;
}
