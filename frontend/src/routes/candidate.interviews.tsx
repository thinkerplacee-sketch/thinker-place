import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useApplications } from "@/hooks/useApplications";
import { PageHeader, SectionCard, StatusBadge } from "@/components/candidate/ui";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, Calendar, Clock, Building2, User, ChevronRight, ExternalLink, CheckCircle2, X, PartyPopper } from "lucide-react";
import { isPlaceholderMode, localDB } from "@/services/localDatabase";

export const Route = createFileRoute("/candidate/interviews")({ component: Interviews });

function Interviews() {
  const { applications, isLoading: appsLoading } = useApplications();
  const [completedBanner, setCompletedBanner] = React.useState<{
    interviewId: string;
    jobTitle: string;
    score: number | null;
    completedAt: string;
  } | null>(null);

  // Check for recently completed interview on mount
  React.useEffect(() => {
    try {
      const completedStr = localStorage.getItem("thinker_place_interview_just_completed");
      if (completedStr) {
        const data = JSON.parse(completedStr);
        setCompletedBanner(data);
        // Auto-dismiss after 10 seconds
        const timer = setTimeout(() => {
          setCompletedBanner(null);
        }, 10000);
        // Remove flag so it doesn't show again on next visit
        localStorage.removeItem("thinker_place_interview_just_completed");
        return () => clearTimeout(timer);
      }
    } catch (_) {}
  }, []);

  // Query interviews linked to candidate applications
  const { data: interviews = [], isLoading: ivsLoading } = useQuery({
    queryKey: ["candidateInterviews", applications],
    queryFn: async () => {
      if (applications.length === 0) return [];
      const appIds = applications.map((app) => app.id);

      if (isPlaceholderMode()) {
        const allInterviews = localDB.getTable("thinker_place_interviews");
        const allJobs = localDB.getTable("thinker_place_jobs");
        return allInterviews
          .filter((iv: any) => appIds.includes(iv.application_id))
          .map((iv: any) => {
            const app = applications.find((a: any) => a.id === iv.application_id);
            const job = allJobs.find((j: any) => j.id === app?.job_id);
            return {
              ...iv,
              applications: {
                jobs: { title: job?.title || "Unknown Role", department: job?.department || "" }
              }
            };
          });
      }

      const { data, error } = await supabase
        .from("interviews")
        .select(`
          *,
          applications:application_id(
            jobs:job_id(title, department)
          )
        `)
        .in("application_id", appIds);
      if (error) throw error;
      return data || [];
    },
    enabled: applications.length > 0,
  });

  // Recovery: if an interview was completed before the status-update fix,
  // check localStorage for the saved report and retroactively mark it Completed.
  React.useEffect(() => {
    if (!isPlaceholderMode()) return;
    try {
      const reportStr = localStorage.getItem("lastInterviewReport");
      if (!reportStr) return;
      const report = JSON.parse(reportStr);
      const interviewId = report.interview_id;
      if (!interviewId) return;

      const allInterviews = localDB.getTable("thinker_place_interviews");
      const match = allInterviews.find((iv: any) =>
        (iv.id === interviewId || (iv.meeting_link && iv.meeting_link.includes(interviewId))) &&
        iv.status === "Scheduled"
      );

      if (match) {
        match.status = "Completed";
        match.score = report.accuracy || report.score || 50;
        match.feedback = report.feedback || "AI evaluation completed.";
        match.recommendation = report.recommendation || "Hold";
        match.updated_at = new Date().toISOString();
        localDB.saveTable("thinker_place_interviews", allInterviews);
        console.log("Recovery: Interview retroactively marked as Completed:", match.id);
        // Remove the flag so we don't loop, then reload to show the updated data
        localStorage.removeItem("lastInterviewReport");
        window.location.reload();
      }
    } catch (e) {
      console.warn("Interview recovery check failed:", e);
    }
  }, [interviews]);

  const handleJoinMeeting = (iv: any) => {
    let profileName = "Candidate";
    try {
      const profileStr = localStorage.getItem("thinker_place_candidate_active_session") || localStorage.getItem("thinker_place_active_session");
      if (profileStr) {
        const p = JSON.parse(profileStr);
        if (p?.name || p?.full_name) profileName = p.name || p.full_name;
      }
    } catch (_) {}

    if (profileName === "Candidate" || profileName === "System Admin") {
      const appName = iv.applications?.candidate_name || iv.applications?.full_name || iv.applications?.name || iv.candidate_name || iv.candidateName;
      if (appName) profileName = appName;
    }

    const jobTitle = iv.applications?.jobs?.title || iv.job_title || iv.jobTitle || "Technical Position";
    const department = iv.applications?.jobs?.department || iv.department || "Engineering";
    const requiredSkills = iv.applications?.jobs?.requirements || iv.requirements || "React, TypeScript, Problem Solving";
    const experienceLevel = iv.applications?.jobs?.experience_level || iv.experience_level || "3-5 years";
    const jobDescription = iv.applications?.jobs?.description || iv.job_description || "";

    const contextPayload = {
      roomId: iv.id,
      jobTitle,
      department,
      experienceLevel,
      requiredSkills: typeof requiredSkills === "string" ? requiredSkills.split(",").map((s: string) => s.trim()).filter(Boolean) : requiredSkills,
      jobDescription,
      candidateName: profileName,
      type: iv.type || "Technical"
    };

    localStorage.setItem("thinker_place_active_interview_context", JSON.stringify(contextPayload));
  };

  // Filter: only truly upcoming interviews (Scheduled status)
  const upcoming = interviews.filter((iv: any) => iv.status === "Scheduled");
  const past = interviews.filter((iv: any) => iv.status === "Completed" || iv.status === "Cancelled");

  const isLoadingTotal = appsLoading || ivsLoading;

  return (
    <div className="space-y-6">
      <PageHeader title="Interview Center" subtitle="Manage upcoming interviews and review past feedback." />

      {/* ── Recently Completed Banner ── */}
      {completedBanner && (
        <div className="relative overflow-hidden rounded-2xl border border-success/30 bg-gradient-to-r from-success/10 via-success/5 to-emerald-500/10 p-5 shadow-soft animate-in fade-in slide-in-from-top-4 duration-500">
          <button
            onClick={() => setCompletedBanner(null)}
            className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-success/20 grid place-items-center shrink-0">
              <PartyPopper className="h-6 w-6 text-success" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-success" />
                Interview Completed!
              </h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                Your interview for <span className="font-semibold text-foreground">{completedBanner.jobTitle}</span> has been successfully submitted.
                {completedBanner.score !== null && (
                  <> You scored <span className="font-bold text-success">{completedBanner.score}%</span>.</>
                )}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                🎉 Great job! Your evaluation has been sent to the hiring team. You'll hear back soon.
              </p>
            </div>
          </div>
        </div>
      )}

      {isLoadingTotal ? (
        <div className="py-12 text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
          <p className="text-xs text-muted-foreground">Loading interview schedule...</p>
        </div>
      ) : (
        <>
          <SectionCard title="Upcoming Interviews">
            {upcoming.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                <p className="text-xs">No upcoming interviews scheduled.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {upcoming.map((iv: any) => (
                  <Card key={iv.id} className="rounded-2xl border-border shadow-soft overflow-hidden">
                    <div className="h-2 bg-gradient-to-r from-primary to-purple-accent" />
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="min-w-0">
                          <div className="font-semibold">{iv.applications?.jobs?.title}</div>
                          <div className="text-xs text-primary font-medium">{iv.type} Panel</div>
                        </div>
                        <StatusBadge status="Scheduled" />
                      </div>
                      <ul className="space-y-1.5 text-xs text-muted-foreground">
                        <li className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          {new Date(iv.scheduled_at).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </li>
                        <li className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {new Date(iv.scheduled_at).toLocaleTimeString(undefined, {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </li>
                      </ul>
                      <div className="mt-4 rounded-lg bg-info/10 text-info text-xs p-3">
                        <strong>Instructions:</strong> Please join 5 minutes early. Have your resume ready.
                      </div>
                      <div className="mt-4 flex gap-2">
                        {iv.meeting_link ? (
                          <a
                            href={`/interview/${iv.id}`}
                            onClick={() => handleJoinMeeting(iv)}
                            className="w-full"
                          >
                            <Button className="rounded-xl w-full gap-2">
                              <Video className="h-4 w-4" /> Join Meeting
                            </Button>
                          </a>
                        ) : (
                          <Button disabled className="rounded-xl flex-1">
                            Link Pending
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard title="Past Interviews">
            {past.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                <p className="text-xs">No past interviews on record.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {past.map((iv: any) => (
                  <div
                    key={iv.id}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-4 rounded-xl border border-border p-4 hover:bg-muted/40 transition"
                  >
                    <div className="h-11 w-11 rounded-xl bg-muted grid place-items-center shrink-0">
                      <Building2 className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold truncate">{iv.applications?.jobs?.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {iv.type} Panel ·{" "}
                        {new Date(iv.scheduled_at).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                        })}
                      </div>
                      <div className="text-xs mt-1 truncate">💬 {iv.feedback || "Feedback pending."}</div>
                    </div>
                    <div className="text-right pr-2">
                      <div className="text-sm font-bold text-success">{iv.score !== null ? `${iv.score}%` : "N/A"}</div>
                      <div className="text-[9px] text-muted-foreground">Technical Score</div>
                    </div>
                    <StatusBadge status={iv.status === "Completed" ? "Completed" : "Closed"} />
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </>
      )}
    </div>
  );
}

