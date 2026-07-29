// src/services/assessmentService.ts
import { supabase } from "@/lib/supabaseClient";
import { ApiError } from "@/utils/errors";
import { auditService } from "./auditService";
import { isPlaceholderMode, localDB } from "./localDatabase";

export interface AssessmentData {
  id: string;
  job_id: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  passing_score: number;
  created_at: string;
  updated_at: string;
}

export interface QuestionData {
  id: string;
  assessment_id: string;
  type: "mcq" | "subjective" | "coding";
  question_text: string;
  options: any;
  correct_answer: string;
  points: number;
}

export interface SubmissionData {
  id?: string;
  assessment_id: string;
  application_id: string;
  score?: number | null;
  passed?: boolean;
  status: "started" | "submitted" | "evaluated";
  answers: Record<string, string>;
  feedback?: string | null;
  created_at?: string;
  updated_at?: string;
}

export const assessmentService = {
  async getAssessmentsByJob(jobId: string): Promise<AssessmentData[]> {
    const { data, error } = await supabase
      .from("assessments")
      .select("*")
      .eq("job_id", jobId);

    if (error) {
      throw new ApiError(error.message);
    }
    return data as AssessmentData[];
  },

  async getQuestions(assessmentId: string): Promise<QuestionData[]> {
    const { data, error } = await supabase
      .from("assessment_questions")
      .select("*")
      .eq("assessment_id", assessmentId);

    if (error) {
      throw new ApiError(error.message);
    }
    return data as QuestionData[];
  },

  async createSubmission(assessmentId: string, applicationId: string): Promise<SubmissionData> {
    if (isPlaceholderMode()) {
      const list = localDB.getTable("thinker_place_submissions");
      const newSub = {
        id: "sub-" + Date.now(),
        assessment_id: assessmentId,
        application_id: applicationId,
        status: "started",
        answers: {},
        created_at: new Date().toISOString()
      };
      list.push(newSub);
      localDB.saveTable("thinker_place_submissions", list);
      return newSub as SubmissionData;
    }

    const { data, error } = await supabase
      .from("assessment_submissions")
      .insert([{
        assessment_id: assessmentId,
        application_id: applicationId,
        status: "started",
        answers: {}
      }])
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Could not register assessment session.");
    }

    // Trigger Audit Log
    await auditService.logAction("Assessment Assignment", { assessmentId, applicationId, submissionId: data.id });

    return data as SubmissionData;
  },

  async submitAnswers(submissionId: string, answers: Record<string, string>): Promise<SubmissionData> {
    // 1. Fetch submission details
    const { data: submission, error: subErr } = await supabase
      .from("assessment_submissions")
      .select("*")
      .eq("id", submissionId)
      .single();

    if (subErr || !submission) {
      throw new ApiError("Assessment submission session not found.");
    }

    // 2. Fetch assessment details to know passing criteria
    const { data: assessment, error: assessErr } = await supabase
      .from("assessments")
      .select("passing_score")
      .eq("id", submission.assessment_id)
      .single();

    if (assessErr || !assessment) {
      throw new ApiError("Assessment configuration not found.");
    }

    // 3. Fetch questions to perform auto-grading
    const questions = await this.getQuestions(submission.assessment_id);
    let score = 0;
    let maxPoints = 0;

    questions.forEach((q) => {
      maxPoints += q.points || 10;
      const candidateAns = (answers[q.id] || "").trim().toLowerCase();
      const correctAns = (q.correct_answer || "").trim().toLowerCase();

      if (candidateAns === correctAns) {
        score += q.points || 10;
      }
    });

    // Calculate percentage score
    const pctScore = maxPoints > 0 ? Math.round((score / maxPoints) * 100) : 0;
    const passed = pctScore >= (assessment.passing_score || 60);

    // 4. Update submission in DB
    const { data, error: updateErr } = await supabase
      .from("assessment_submissions")
      .update({
        answers,
        score: pctScore,
        passed,
        status: "evaluated",
        feedback: `Auto-graded. Correct score: ${pctScore}% (Passed: ${passed ? "Yes" : "No"})`
      })
      .eq("id", submissionId)
      .select()
      .single();

    if (updateErr || !data) {
      throw new ApiError(updateErr?.message || "Failed to submit assessment.");
    }

    // 5. Workflow Automation Engine (Phase 7):
    // If candidate passes, auto-update application status to 'Interview' or 'Assessment' depending on result
    const nextStatus = passed ? "Interview" : "Rejected";
    const { error: appUpdateErr } = await supabase
      .from("applications")
      .update({ status: nextStatus })
      .eq("id", submission.application_id);

    if (appUpdateErr) {
      console.warn("Workflow automation warning: Could not auto-progress application after grading.", appUpdateErr.message);
    } else if (passed && submission.application_id) {
      try {
        const { data: existingIv } = await supabase.from("interviews").select("id").eq("application_id", submission.application_id).eq("status", "Scheduled").maybeSingle();
        if (!existingIv) {
          const ivId = "iv-" + Date.now();
          await supabase.from("interviews").insert({
            application_id: submission.application_id,
            type: "AI",
            status: "Scheduled",
            scheduled_at: new Date(Date.now() + 3600000 * 24).toISOString(),
            meeting_link: "/interview/" + ivId
          });
        }
      } catch (scheduleErr) {
        console.warn("Failed to auto-schedule interview in Supabase:", scheduleErr);
      }
    }

    // Trigger Audit Log
    await auditService.logAction("Assessment Submission", {
      submissionId,
      assessmentId: submission.assessment_id,
      score: pctScore,
      passed,
      applicationId: submission.application_id
    });

    return data as SubmissionData;
  }
};
