// src/services/assessmentAIService.ts
import { supabase } from "@/lib/supabaseClient";
import { AIProviderFactory, GeneratedQuestion, AssessmentEvaluationResult } from "@/providers/ai/aiProvider";
import { ApiError } from "@/utils/errors";
import { localDB, isPlaceholderMode } from "./localDatabase";
import { assessmentService } from "./assessmentService";
import { auditService } from "./auditService";
import { notificationService } from "./notificationService";

export const assessmentAIService = {
  async generateAssessmentForCandidate(applicationId: string, jobId: string, candidateId: string, providerName: string = "Nvidia") {
    const provider = AIProviderFactory.getProvider(providerName);
    
    // Fetch job and candidate details
    let jobTitle = "Software Engineer";
    let requirements = "React, Node.js";
    let candidateSkills = "React, TypeScript";

    if (isPlaceholderMode()) {
      const jobs = localDB.getTable("thinker_place_jobs");
      const job = jobs.find(j => j.id === jobId);
      if (job) {
        jobTitle = job.title;
        requirements = job.requirements;
      }
    } else {
      const { data: jobData } = await supabase.from("jobs").select("title, requirements").eq("id", jobId).single();
      if (jobData) {
        jobTitle = jobData.title;
        requirements = jobData.requirements;
      }
      
      const { data: profileData } = await supabase.from("profiles").select("skills").eq("id", candidateId).single();
      if (profileData && profileData.skills) {
        candidateSkills = profileData.skills.join(", ");
      }
    }

    const generatedQuestions = await provider.generateAssessment(jobTitle, requirements, candidateSkills);
    
    let assessmentId = `ai-assess-${Date.now()}`;
    
    if (isPlaceholderMode()) {
      const assessments = localDB.getTable("thinker_place_assessments");
      assessments.push({
        id: assessmentId,
        job_id: jobId,
        title: `AI Assessment: ${jobTitle}`,
        description: "Auto-generated assessment tailored for the candidate.",
        duration: 30,
        passing_score: 60,
        questions: generatedQuestions,
        generated_by_ai: true,
        candidate_id: candidateId
      });
      localDB.saveTable("thinker_place_assessments", assessments);
      
      const sub = await assessmentService.createSubmission(assessmentId, applicationId);
      await notificationService.createNotification(candidateId, "New AI Assessment Assigned", `An AI-generated assessment for ${jobTitle} is ready for you.`, "assessment_assigned");
      return { assessmentId, submissionId: sub.id, questions: generatedQuestions };
    }

    // Supabase logic
    const { data: assessmentData, error: assessErr } = await supabase
      .from("assessments")
      .insert([{
        job_id: jobId,
        title: `AI Assessment: ${jobTitle}`,
        description: "Auto-generated assessment tailored for the candidate.",
        duration_minutes: 30,
        passing_score: 60,
        generated_by_ai: true,
        candidate_id: candidateId
      }])
      .select()
      .single();
      
    if (assessErr || !assessmentData) throw new ApiError("Failed to generate AI assessment");
    assessmentId = assessmentData.id;

    // Insert questions
    const questionsToInsert = generatedQuestions.map(q => ({
      assessment_id: assessmentId,
      type: q.type,
      question_text: q.question,
      options: {},
      correct_answer: q.evaluation_criteria,
      points: q.points
    }));
    
    await supabase.from("assessment_questions").insert(questionsToInsert);
    
    const sub = await assessmentService.createSubmission(assessmentId, applicationId);
    await auditService.logAction("AI Assessment Generated", { assessmentId, applicationId });
    await notificationService.createNotification(candidateId, "New AI Assessment Assigned", `An AI-generated assessment for ${jobTitle} is ready for you.`, "assessment_assigned");
    
    return { assessmentId, submissionId: sub.id, questions: generatedQuestions };
  },

  async evaluateSubmission(submissionId: string, providerName: string = "Nvidia") {
    const provider = AIProviderFactory.getProvider(providerName);
    
    if (isPlaceholderMode()) {
      const subs = localDB.getTable("thinker_place_submissions");
      const subIndex = subs.findIndex(s => s.id === submissionId);
      if (subIndex === -1) throw new ApiError("Submission not found");
      
      const sub = subs[subIndex];
      const assessments = localDB.getTable("thinker_place_assessments");
      const assessment = assessments.find(a => a.id === sub.assessment_id);
      
      let totalScore = 0;
      let allStrengths: string[] = [];
      let allWeaknesses: string[] = [];
      
      const evals = localDB.getTable("thinker_place_question_evaluations");
      
      for (const q of assessment.questions || []) {
        const answer = (sub.answers && (sub.answers[q.id] || sub.answers[q.question] || sub.answers[q.question_text])) || "";
        const result = await provider.evaluateAssessment(q.question || q.question_text || "", q.evaluation_criteria || "", answer);
        
        totalScore += result.score;
        allStrengths.push(...result.strengths);
        allWeaknesses.push(...result.weaknesses);
        
        evals.push({
          id: `eval-${Date.now()}-${Math.random()}`,
          submission_id: submissionId,
          question_text: q.question,
          score: result.score,
          feedback: result.feedback
        });
      }
      localDB.saveTable("thinker_place_question_evaluations", evals);
      
      const finalScorePercentage = Math.round((totalScore / (assessment.questions.length * 20)) * 100);
      const passed = finalScorePercentage >= assessment.passing_score;
      
      subs[subIndex] = {
        ...sub,
        status: "evaluated",
        score: finalScorePercentage,
        passed,
        ai_feedback_summary: `AI Evaluation completed. Score: ${finalScorePercentage}%`,
        strengths: [...new Set(allStrengths)].slice(0, 5),
        weaknesses: [...new Set(allWeaknesses)].slice(0, 5)
      };
      
      localDB.saveTable("thinker_place_submissions", subs);
      
      if (passed && sub.application_id) {
        const apps = localDB.getTable("thinker_place_applications") || [];
        const app = apps.find((a: any) => a.id === sub.application_id);
        if (app) {
          app.status = "Interview";
          localDB.saveTable("thinker_place_applications", apps);

          const interviews = localDB.getTable("thinker_place_interviews") || [];
          const existingIv = interviews.find((i: any) => i.application_id === app.id && i.status === "Scheduled");
          if (!existingIv) {
            const jobs = localDB.getTable("thinker_place_jobs") || [];
            const job = jobs.find((j: any) => j.id === app.job_id);
            const ivId = "iv-" + Date.now();
            interviews.push({
              id: ivId,
              application_id: app.id,
              candidate_id: app.candidate_id || assessment.candidate_id || "candidate-user-id",
              candidate_name: app.candidate_name || app.full_name || app.name || "Candidate",
              candidateName: app.candidate_name || app.full_name || app.name || "Candidate",
              job_id: app.job_id || job?.id || null,
              job_title: job?.title || app.job_title || app.jobTitle || app.title || "Technical Position",
              jobTitle: job?.title || app.job_title || app.jobTitle || app.title || "Technical Position",
              department: job?.department || app.department || "Engineering",
              experience_level: job?.experience_level || app.experience_level || "3-5 years",
              type: "AI",
              status: "Scheduled",
              scheduled_at: new Date(Date.now() + 3600000 * 24).toISOString(),
              meeting_link: "/interview/" + ivId,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            });
            localDB.saveTable("thinker_place_interviews", interviews);
          }
        }
      }
      
      await notificationService.createNotification(assessment.candidate_id || "candidate-user-id", "Assessment Evaluated", `Your recent assessment for ${assessment.title} has been evaluated. You scored ${finalScorePercentage}%.`, "assessment_evaluated");
      return { score: finalScorePercentage, passed };
    }

    // Supabase logic
    const { data: subData } = await supabase.from("assessment_submissions").select("*").eq("id", submissionId).single();
    if (!subData) throw new ApiError("Submission not found");
    
    const { data: questions } = await supabase.from("assessment_questions").select("*").eq("assessment_id", subData.assessment_id);
    
    let totalScore = 0;
    let allStrengths: string[] = [];
    let allWeaknesses: string[] = [];
    
    const evaluationsToInsert = [];
    
    for (const q of questions || []) {
      const answer = (subData.answers && (subData.answers[q.id] || subData.answers[q.question_text] || subData.answers[q.question])) || "";
      const result = await provider.evaluateAssessment(q.question_text || q.question || "", q.correct_answer || "", answer);
      
      totalScore += result.score;
      allStrengths.push(...result.strengths);
      allWeaknesses.push(...result.weaknesses);
      
      evaluationsToInsert.push({
        submission_id: submissionId,
        question_id: q.id,
        score: result.score,
        feedback: result.feedback
      });
    }
    
    if (evaluationsToInsert.length > 0) {
      await supabase.from("question_evaluations").insert(evaluationsToInsert);
    }
    
    const { data: assessData } = await supabase.from("assessments").select("passing_score").eq("id", subData.assessment_id).single();
    const passingScore = assessData?.passing_score || 60;
    
    const maxScore = (questions?.length || 5) * 20;
    const finalScorePercentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
    const passed = finalScorePercentage >= passingScore;
    
    const { error: updateErr } = await supabase.from("assessment_submissions").update({
      status: "evaluated",
      score: finalScorePercentage,
      passed,
      ai_feedback_summary: `AI Evaluation completed. Score: ${finalScorePercentage}%`,
      strengths: [...new Set(allStrengths)].slice(0, 5),
      weaknesses: [...new Set(allWeaknesses)].slice(0, 5)
    }).eq("id", submissionId);
    
    if (updateErr) {
      console.warn("AI Columns failed to update. Retrying with basic columns...", updateErr.message);
      const { error: retryErr } = await supabase.from("assessment_submissions").update({
        status: "evaluated",
        score: finalScorePercentage,
        passed
      }).eq("id", submissionId);
      if (retryErr) throw new ApiError(retryErr.message);
    }

    if (passed && subData.application_id) {
      try {
        await supabase.from("applications").update({ status: "Interview" }).eq("id", subData.application_id);
        const { data: existingIv } = await supabase.from("interviews").select("id").eq("application_id", subData.application_id).eq("status", "Scheduled").maybeSingle();
        if (!existingIv) {
          const { data: appRecord } = await supabase.from("applications").select("*, jobs(*)").eq("id", subData.application_id).single();
          if (appRecord) {
            const ivId = "iv-" + Date.now();
            await supabase.from("interviews").insert({
              application_id: appRecord.id,
              type: "AI",
              status: "Scheduled",
              scheduled_at: new Date(Date.now() + 3600000 * 24).toISOString(),
              meeting_link: "/interview/" + ivId
            });
          }
        }
      } catch (scheduleErr) {
        console.warn("Failed to auto-schedule AI interview in Supabase:", scheduleErr);
      }
    }
    
    try {
      await auditService.logAction("AI Assessment Evaluated", { submissionId, finalScorePercentage, passed });
    } catch (auditErr) {
      console.warn("Failed to insert audit log (expected for candidates due to RLS):", auditErr);
    }
    
    // Fetch candidate ID for notification
    const { data: appData } = await supabase.from("applications").select("candidate_id").eq("id", subData.application_id).single();
    if (appData?.candidate_id) {
      await notificationService.createNotification(appData.candidate_id, "Assessment Evaluated", `Your recent assessment has been evaluated. You scored ${finalScorePercentage}%.`, "assessment_evaluated");
    }

    return { score: finalScorePercentage, passed };
  }
};
