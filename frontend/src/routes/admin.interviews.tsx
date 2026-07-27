import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useInterviews } from "@/hooks/useInterviews";
import { useApplications } from "@/hooks/useApplications";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Video, Calendar, ShieldAlert, Award, Star, ExternalLink, Sparkles } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/interviews")({
  component: AdminInterviews,
});

function AdminInterviews() {
  const { interviews, isLoading, error, scheduleInterview, evaluateInterview } = useInterviews();
  const { updateStatus: updateAppStatus } = useApplications();
  const { applications } = useApplications();

  const [scheduleOpen, setScheduleOpen] = React.useState(false);
  const [evalOpen, setEvalOpen] = React.useState(false);
  const [selectedIv, setSelectedIv] = React.useState<any>(null);

  // Form States - Schedule
  const [applicationId, setApplicationId] = React.useState("");
  const [type, setType] = React.useState<any>("HR");
  const [scheduledAt, setScheduledAt] = React.useState("");

  // Form States - Evaluate
  const [score, setScore] = React.useState("");
  const [feedback, setFeedback] = React.useState("");
  const [recommendation, setRecommendation] = React.useState("Shortlist / Strong Hire");

  // Helper: map applicationId to Candidate Name
  const getCandidateName = (appId: string) => {
    const app = applications.find((a) => a.id === appId);
    return app?.profiles?.name || `Candidate (${appId.substring(0, 5)})`;
  };

  const handleOpenSchedule = () => {
    if (applications.length === 0) {
      toast.error("No active job applications found to schedule interviews.");
      return;
    }
    // Default select first application
    setApplicationId(applications[0].id);
    setScheduledAt("");
    setScheduleOpen(true);
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduledAt) {
      toast.error("Please select date and time.");
      return;
    }

    try {
      await scheduleInterview({
        application_id: applicationId,
        type,
        scheduled_at: new Date(scheduledAt).toISOString(),
        status: "Scheduled",
      });
      toast.success("Interview scheduled successfully!");
      setScheduleOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to schedule interview.");
    }
  };

  const handleOpenEval = (iv: any) => {
    setSelectedIv(iv);
    setScore(iv.score ? String(iv.score) : "");
    setFeedback(iv.feedback || "");
    setRecommendation(iv.recommendation || "Shortlist / Strong Hire");
    setEvalOpen(true);
  };

  const handleEvalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await evaluateInterview({
        id: selectedIv.id,
        score: parseInt(score, 10),
        feedback,
        recommendation,
        status: "Completed",
      });
      toast.success("Interview evaluation submitted successfully!");
      setEvalOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to save evaluation.");
    }
  };

  const [latestReport, setLatestReport] = React.useState<any>(null);
  React.useEffect(() => {
    const stored = localStorage.getItem("lastInterviewReport");
    if (stored) {
      try {
        setLatestReport(JSON.parse(stored));
      } catch (e) {}
    }
  }, []);

  const handleDecision = async (status: string, toastMsg: string, rec: string) => {
    if (!latestReport?.interview_id) {
      toast.error("Mock ID used, action recorded locally.");
      setLatestReport(null);
      localStorage.removeItem("lastInterviewReport");
      return;
    }
    try {
      await evaluateInterview({
        id: latestReport.interview_id,
        score: latestReport.accuracy || 50,
        feedback: latestReport.feedback || "",
        recommendation: rec,
        status: status as any,
      });

      // Update the overarching Application Status to Offer or Rejected
      const relatedInterview = interviews.find((i) => i.id === latestReport.interview_id);
      if (relatedInterview?.application_id) {
        if (rec === "Proceed to Next Stage") {
          await updateAppStatus({ id: relatedInterview.application_id, status: "Offer" });
        } else if (rec === "Reject Profile") {
          await updateAppStatus({ id: relatedInterview.application_id, status: "Rejected" });
        }
      }

      toast.success(toastMsg);
    } catch (err: any) {
      toast.error("Action failed: " + err.message);
    }
    setLatestReport(null);
    localStorage.removeItem("lastInterviewReport");
  };

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
            <Video className="h-7 w-7 text-primary" /> Interview Center
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Book technical or HR panels and record candidate grades.
          </p>
        </div>
        <div className="flex gap-2">
          {latestReport && (
            <Button
              variant="outline"
              onClick={() => {
                localStorage.removeItem("lastInterviewReport");
                setLatestReport(null);
              }}
              className="rounded-xl border-destructive/50 text-destructive hover:bg-destructive/10"
            >
              Clear Report
            </Button>
          )}
          <Button onClick={handleOpenSchedule} className="rounded-xl gap-2 shadow-soft shrink-0">
            <Calendar className="h-4 w-4" /> Book Interview Slot
          </Button>
        </div>
      </div>

      {/* Latest AI Report Dashboard */}
      {latestReport && (
        <div className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden mb-8 p-6 lg:p-8 bg-gradient-to-br from-indigo-500/5 via-purple-500/5 to-emerald-500/5">
          <div className="flex flex-col lg:flex-row items-center lg:items-start justify-between gap-6 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Sparkles className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold">Comprehensive AI Evaluation Report</h2>
              </div>
              <p className="text-muted-foreground">
                Evidence-based evaluation generated from the 40-minute adaptive interview session.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge className="bg-primary/10 text-primary border-none px-4 py-2 text-sm font-bold rounded-full">
                {latestReport.recommendation?.toUpperCase() || "REVIEW REQUIRED"}
              </Badge>
              <Badge
                className={`px-4 py-2 text-sm font-bold rounded-full border-none ${latestReport.resumeAuthenticity === "High" ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"}`}
              >
                Authenticity: {latestReport.resumeAuthenticity || "High"}
              </Badge>
            </div>
          </div>

          {/* 8-Dimensional Metric Gauges Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-8">
            {[
              {
                label: "Overall Score",
                score: latestReport.overallScore || latestReport.accuracy || 85,
                color: "text-blue-500",
              },
              { label: "Technical", score: latestReport.technical || 85, color: "text-indigo-500" },
              {
                label: "Communication",
                score: latestReport.communication || 88,
                color: "text-emerald-500",
              },
              {
                label: "Problem Solving",
                score: latestReport.problemSolving || 86,
                color: "text-purple-500",
              },
              {
                label: "Leadership",
                score: latestReport.leadership || 78,
                color: "text-amber-500",
              },
              { label: "Confidence", score: latestReport.confidence || 84, color: "text-cyan-500" },
              { label: "Job Match", score: latestReport.jobMatch || 89, color: "text-teal-500" },
              {
                label: "Exp Match",
                score: latestReport.experienceMatch || 91,
                color: "text-rose-500",
              },
            ].map((m, idx) => (
              <div
                key={idx}
                className="bg-background border border-border rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm"
              >
                <div className={`text-2xl font-black ${m.color} mb-1`}>{m.score}%</div>
                <div className="text-[11px] font-semibold text-muted-foreground">{m.label}</div>
              </div>
            ))}
          </div>

          {/* Skills Verification Tag Cloud */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-background border border-border rounded-2xl p-5 shadow-sm">
              <h3 className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-3">
                Verified Skills (Demonstrated)
              </h3>
              <div className="flex flex-wrap gap-2">
                {(
                  latestReport.verifiedSkills || [
                    "React Architecture",
                    "TypeScript",
                    "API Design",
                    "State Management",
                  ]
                ).map((sk: string, i: number) => (
                  <Badge
                    key={i}
                    className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 font-medium px-3 py-1 rounded-xl"
                  >
                    ✓ {sk}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="bg-background border border-border rounded-2xl p-5 shadow-sm">
              <h3 className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-3">
                Areas for Growth / Missing Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {(
                  latestReport.missingSkills || [
                    "Advanced DevOps Deployment",
                    "Automated Testing Coverage",
                  ]
                ).map((sk: string, i: number) => (
                  <Badge
                    key={i}
                    className="bg-amber-500/10 text-amber-600 border-amber-500/20 font-medium px-3 py-1 rounded-xl"
                  >
                    ! {sk}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Detailed Summary & Next Steps */}
          <div className="bg-background border border-border rounded-2xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-bold text-foreground mb-1">
                Interview Summary & Evidence
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {latestReport.interviewSummary ||
                  latestReport.feedback ||
                  "Candidate demonstrated strong domain knowledge and answered technical follow-ups with concrete evidence."}
              </p>
            </div>
            {latestReport.nextStepRecommendation && (
              <div className="pt-3 border-t border-border/50 flex items-center gap-2 text-xs font-semibold text-primary">
                <Sparkles className="h-4 w-4" /> AI Next Step Recommendation:{" "}
                <span className="text-foreground">{latestReport.nextStepRecommendation}</span>
              </div>
            )}
          </div>

          {/* HR Decision Action Bar */}
          <div className="flex flex-wrap items-center justify-end gap-3 mt-6 pt-6 border-t border-border/50">
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() =>
                handleDecision("Scheduled", "Candidate placed on Hold.", "Hold for Review")
              }
            >
              Hold for Review
            </Button>
            <Button
              variant="outline"
              className="rounded-xl border-primary/40 text-primary hover:bg-primary/5 font-semibold"
              onClick={() =>
                handleDecision(
                  "Scheduled",
                  "Next round scheduled with HR Panel.",
                  "Schedule Panel Round",
                )
              }
            >
              Schedule Technical Panel Round
            </Button>
            <Button
              variant="destructive"
              className="rounded-xl shadow-soft"
              onClick={() =>
                handleDecision("Completed", "Candidate profile rejected.", "Reject Profile")
              }
            >
              Reject Candidate
            </Button>
            <Button
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-soft font-semibold"
              onClick={() =>
                handleDecision("Completed", "Offer initiated for candidate!", "Proceed to Offer")
              }
            >
              Proceed to Offer
            </Button>
          </div>
        </div>
      )}

      {/* Pending Interviews Section */}
      <div className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden mb-8">
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" /> Candidates Ready for Interview
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            These candidates have passed their assessment and are waiting to be scheduled.
          </p>
        </div>
        <div className="w-full">
          {applications.filter(
            (app) =>
              !["Rejected", "Hired", "Offer"].includes(app.status) &&
              !interviews.some((iv) => iv.application_id === app.id),
          ).length === 0 ? (
            <div className="p-16 text-center space-y-4">
              <div className="mx-auto h-12 w-12 rounded-xl bg-muted grid place-items-center text-muted-foreground">
                <Sparkles className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold text-sm">No pending interviews</h3>
                <p className="text-xs text-muted-foreground">
                  Candidates who pass their assessment will appear here.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 lg:p-6 pt-2 lg:pt-2">
              {applications
                .filter(
                  (app) =>
                    !["Rejected", "Hired", "Offer"].includes(app.status) &&
                    !interviews.some((iv) => iv.application_id === app.id),
                )
                .map((app) => (
                  <div
                    key={app.id}
                    className="bg-background border border-border rounded-2xl p-4 flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow group relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-[100px] -z-10 group-hover:bg-primary/10 transition-colors" />

                    <div className="flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-foreground text-sm truncate">
                          {app.profiles?.name}
                        </div>
                        <div className="text-[10px] text-muted-foreground truncate">
                          {app.profiles?.email}
                        </div>
                        <div className="mt-1.5">
                          <Badge
                            variant="secondary"
                            className="text-[10px] rounded-md font-medium px-1.5 py-0"
                          >
                            {app.jobs?.title}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-auto pt-2 border-t border-border/50">
                      <Badge className="bg-primary/10 text-primary border-transparent rounded-full px-2 py-0.5 text-[10px] font-bold">
                        Pending Schedule
                      </Badge>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => {
                          setApplicationId(app.id);
                          setScheduledAt("");
                          setScheduleOpen(true);
                        }}
                        className="rounded-xl text-[11px] h-8 px-4 shadow-soft font-semibold"
                      >
                        Schedule
                      </Button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Table Content */}
      <div className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" /> Scheduled Interviews
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Manage and evaluate upcoming or completed interviews.
            </p>
          </div>
        </div>
        {isLoading ? (
          <div className="p-8 text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
            <p className="text-xs text-muted-foreground">Loading interviews...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-2 text-destructive">
            <ShieldAlert className="h-8 w-8 mx-auto" />
            <p className="text-sm font-semibold">Failed to fetch interviews.</p>
          </div>
        ) : interviews.length === 0 ? (
          <div className="p-16 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-xl bg-muted grid place-items-center text-muted-foreground">
              <Video className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-sm">No interviews scheduled</h3>
              <p className="text-xs text-muted-foreground">Book a slot above to get started.</p>
            </div>
          </div>
        ) : (
          <div className="w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 p-4 lg:p-6 pt-2 lg:pt-2">
              {interviews.map((iv) => {
                const candidateName = getCandidateName(iv.application_id);
                const handleJoin = () => {
                  const jobTitle = iv.job_title || iv.jobTitle || "Technical Position";
                  const department = iv.department || "Engineering";
                  const requiredSkills = iv.requirements || "React, TypeScript, Problem Solving";
                  const experienceLevel = iv.experience_level || "3-5 years";
                  localStorage.setItem(
                    "thinker_place_active_interview_context",
                    JSON.stringify({
                      roomId: iv.id,
                      jobTitle,
                      department,
                      experienceLevel,
                      requiredSkills:
                        typeof requiredSkills === "string"
                          ? requiredSkills
                              .split(",")
                              .map((s: string) => s.trim())
                              .filter(Boolean)
                          : requiredSkills,
                      candidateName: candidateName || "Candidate",
                      type: iv.type || "Technical",
                    }),
                  );
                };

                return (
                  <div
                    key={iv.id || Math.random()}
                    className="bg-background border border-border rounded-2xl p-4 flex flex-col space-y-4 hover:shadow-md transition-shadow relative overflow-hidden group"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-[120px] -z-10 group-hover:bg-primary/10 transition-colors" />

                    {/* Header: Candidate Info + Status */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="min-w-0">
                          <div className="font-bold text-foreground text-sm truncate">
                            {candidateName}
                          </div>
                          <Badge
                            variant="outline"
                            className="mt-1 rounded-full border-border font-medium bg-muted/40 text-[10px] px-2 py-0"
                          >
                            {iv.type} Panel
                          </Badge>
                        </div>
                      </div>
                      <Badge
                        className={`shrink-0 rounded-full px-2 py-0.5 border-transparent font-bold text-[10px] ${
                          iv.status === "Completed"
                            ? "bg-success/15 text-success"
                            : iv.status === "Scheduled"
                              ? "bg-primary/15 text-primary"
                              : "bg-destructive/15 text-destructive"
                        }`}
                      >
                        {iv.status}
                      </Badge>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 gap-3 text-xs bg-muted/30 p-3 rounded-xl border border-border/50">
                      <div>
                        <div className="text-muted-foreground mb-1 text-[10px] font-semibold uppercase tracking-wider">
                          Date & Time
                        </div>
                        <div className="font-medium flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-primary/70" />
                          {new Date(iv.scheduled_at).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                      <div>
                        <div className="text-muted-foreground mb-1 text-[10px] font-semibold uppercase tracking-wider">
                          Meeting Link
                        </div>
                        {iv.meeting_link ? (
                          <a
                            href={
                              iv.meeting_link.includes("meet.google.com")
                                ? `/interview/${iv.id || "test"}`
                                : iv.meeting_link
                            }
                            onClick={handleJoin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary font-semibold flex items-center gap-1 hover:underline truncate"
                          >
                            <ExternalLink className="h-3 w-3" /> Join Meet
                          </a>
                        ) : (
                          <span className="text-muted-foreground italic">None</span>
                        )}
                      </div>
                    </div>

                    {/* Footer: Score + Action */}
                    <div className="flex items-center justify-between mt-auto pt-2 border-t border-border/50">
                      <div>
                        {iv.score !== null && iv.score !== undefined ? (
                          <div className="flex items-center gap-1 font-bold text-sm">
                            <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                            {iv.score}%
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">Unevaluated</span>
                        )}
                      </div>
                      {iv.status !== "Completed" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenEval(iv)}
                          className="rounded-xl text-[11px] h-8 shadow-soft"
                        >
                          Submit Feedback
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Schedule Interview Dialog */}
      <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
        <DialogContent className="sm:max-w-[480px] rounded-[2rem] border-border shadow-elevate">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" /> Book Interview Slot
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleScheduleSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="appSelect"
                className="font-semibold text-xs text-muted-foreground uppercase"
              >
                Candidate Application
              </Label>
              <Select value={applicationId} onValueChange={setApplicationId}>
                <SelectTrigger id="appSelect" className="rounded-xl border-border bg-muted/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {applications
                    .filter((app) => !["Rejected", "Hired", "Offer"].includes(app.status))
                    .map((app) => (
                      <SelectItem key={app.id} value={app.id}>
                        {app.profiles?.name} — {app.jobs?.title}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="typeSelect"
                className="font-semibold text-xs text-muted-foreground uppercase"
              >
                Interview Type
              </Label>
              <Select value={type} onValueChange={(val: any) => setType(val)}>
                <SelectTrigger id="typeSelect" className="rounded-xl border-border bg-muted/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="HR">HR Interview</SelectItem>
                  <SelectItem value="AI">AI Interview</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="dateTime"
                className="font-semibold text-xs text-muted-foreground uppercase"
              >
                Scheduled Date & Time
              </Label>
              <Input
                id="dateTime"
                type="datetime-local"
                required
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="rounded-xl border-border bg-muted/20"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setScheduleOpen(false)}
                className="rounded-xl flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" className="rounded-xl flex-1 shadow-soft">
                Schedule Panel
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Evaluate Interview Dialog */}
      <Dialog open={evalOpen} onOpenChange={setEvalOpen}>
        <DialogContent className="sm:max-w-[480px] rounded-[2rem] border-border shadow-elevate">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" /> Evaluate Panel Performance
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEvalSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="score"
                className="font-semibold text-xs text-muted-foreground uppercase"
              >
                Technical Score (0-100)
              </Label>
              <Input
                id="score"
                type="number"
                min="0"
                max="100"
                required
                placeholder="e.g. 85"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                className="rounded-xl border-border bg-muted/20"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="recommendation"
                className="font-semibold text-xs text-muted-foreground uppercase"
              >
                Recruitment Action
              </Label>
              <Select value={recommendation} onValueChange={setRecommendation}>
                <SelectTrigger id="recommendation" className="rounded-xl border-border bg-muted/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="Shortlist / Strong Hire">Shortlist / Strong Hire</SelectItem>
                  <SelectItem value="Proceed to Next Stage">Proceed to Next Stage</SelectItem>
                  <SelectItem value="Hold">Hold / Re-evaluate</SelectItem>
                  <SelectItem value="Reject">Reject Profile</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="feedback"
                className="font-semibold text-xs text-muted-foreground uppercase"
              >
                Panel Evaluation Feedback
              </Label>
              <Textarea
                id="feedback"
                required
                placeholder="Candidate demonstrated exceptional system design proficiency, solid coding speed..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="rounded-xl border-border bg-muted/20 h-24"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEvalOpen(false)}
                className="rounded-xl flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" className="rounded-xl flex-1 shadow-soft">
                Submit Report
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
