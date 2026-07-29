import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { assessmentAIService } from "@/services/assessmentAIService";
import { notificationService } from "@/services/notificationService";
import { isPlaceholderMode, localDB } from "@/services/localDatabase";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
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
} from "@/components/ui/dialog";
import {
  ClipboardCheck, CheckCircle2, XCircle, ShieldAlert, Award, FileText, CheckCircle
} from "lucide-react";

export const Route = createFileRoute("/admin/assessments")({
  component: AdminAssessments,
});

function AdminAssessments() {
  const queryClient = useQueryClient();
  const { data: submissions = [], isLoading, error } = useQuery({
    queryKey: ["assessmentSubmissions"],
    queryFn: async () => {
      if (isPlaceholderMode()) {
        const apps = localDB.getTable("thinker_place_applications");
        const profiles = localDB.getTable("thinker_place_profiles");
        const jobs = localDB.getTable("thinker_place_jobs");
        const assessments = localDB.getTable("thinker_place_assessments");
        const localSubs = localDB.getTable("thinker_place_submissions");

        const merged: any[] = [];
        
        localSubs.forEach(sub => {
          const app = apps.find(a => a.id === sub.application_id);
          merged.push({
            ...sub,
            assessments: assessments.find(a => a.id === sub.assessment_id),
            applications: app ? {
              ...app,
              profiles: profiles.find(p => p.id === app.candidate_id),
              jobs: jobs.find(j => j.id === app.job_id)
            } : null
          });
        });

        apps.filter(a => a.status === "Assessment").forEach(app => {
          if (!localSubs.some(s => s.application_id === app.id)) {
            merged.push({
              id: `virtual-${app.id}`,
              application_id: app.id,
              assessment_id: null,
              status: "pending_assignment",
              score: null,
              passed: null,
              applications: {
                ...app,
                profiles: profiles.find(p => p.id === app.candidate_id),
                jobs: jobs.find(j => j.id === app.job_id)
              },
              assessments: null
            });
          }
        });
        return merged;
      }

      const { data: subsData, error: dbErr } = await supabase
        .from("assessment_submissions")
        .select(`
          *,
          assessments:assessment_id(title, passing_score),
          applications:application_id(
            id, status,
            profiles:candidate_id(name, email, avatar_url),
            jobs:job_id(title)
          )
        `);
      if (dbErr) throw dbErr;

      const { data: appsData, error: appsErr } = await supabase
        .from("applications")
        .select(`
          id, status, job_id, candidate_id,
          profiles:candidate_id(name, email, avatar_url),
          jobs:job_id(title)
        `)
        .eq("status", "Assessment");
      if (appsErr) throw appsErr;

      const merged = [...(subsData || [])];
      
      const appsWithoutSubs = (appsData || []).filter(
        app => !merged.some(sub => sub.applications?.id === app.id)
      );

      appsWithoutSubs.forEach(app => {
        merged.push({
          id: `virtual-${app.id}`,
          application_id: app.id,
          assessment_id: null,
          status: "pending_assignment",
          score: null,
          passed: null,
          applications: app,
          assessments: null
        });
      });

      return merged;
    },
    refetchInterval: 5000,
  });

  const [selectedSub, setSelectedSub] = React.useState<any>(null);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [generatingFor, setGeneratingFor] = React.useState<string | null>(null);

  const handleOpenDetails = (sub: any) => {
    setSelectedSub(sub);
    setModalOpen(true);
  };

  const handleGenerateAIAssessment = async (sub: any) => {
    setGeneratingFor(sub.id);
    try {
      await assessmentAIService.generateAssessmentForCandidate(
        sub.applications.id,
        sub.applications.job_id,
        sub.applications.candidate_id
      );
      toast.success("AI Assessment generated and sent to candidate!");
      queryClient.invalidateQueries({ queryKey: ["assessmentSubmissions"] });
    } catch (err: any) {
      toast.error(err.message || "Failed to generate AI assessment.");
    } finally {
      setGeneratingFor(null);
    }
  };

  const handleManualOverride = async (sub: any) => {
    const reason = window.prompt("Enter reason for manual override (optional):");
    if (reason === null) return; // cancelled

    try {
      await supabase.from("assessment_submissions").update({
        override_reason: reason,
        overridden_by: "admin-user-id", // mock admin ID for now
        overridden_at: new Date().toISOString()
      }).eq("id", sub.id);
      
      await supabase.from("applications").update({
        status: "Interview"
      }).eq("id", sub.application_id);
      
      if (isPlaceholderMode()) {
        const apps = localDB.getTable("thinker_place_applications");
        const appIndex = apps.findIndex(a => a.id === sub.application_id);
        if (appIndex !== -1) {
          apps[appIndex].status = "Interview";
          localDB.saveTable("thinker_place_applications", apps);
        }
      }

      await notificationService.createNotification(
        sub.applications.candidate_id, 
        "Application Promoted", 
        "Your application has been manually promoted to the Interview stage.", 
        "application_promoted"
      );

      toast.success("Candidate manually promoted to Interview stage.");
      setModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["assessmentSubmissions"] });
    } catch (err: any) {
      toast.error(err.message || "Failed to manually promote candidate.");
    }
  };

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
          <ClipboardCheck className="h-7 w-7 text-primary" /> Assessment Center
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Monitor candidate technical test completions, scores, and pass/fail statistics.
        </p>
      </div>

      {/* Table Content */}
      <div className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
            <p className="text-xs text-muted-foreground">Loading submissions...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-2 text-destructive">
            <ShieldAlert className="h-8 w-8 mx-auto" />
            <p className="text-sm font-semibold">Failed to fetch assessment submissions.</p>
          </div>
        ) : submissions.length === 0 ? (
          <div className="p-16 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-xl bg-muted grid place-items-center text-muted-foreground">
              <ClipboardCheck className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-sm">No test sessions recorded</h3>
              <p className="text-xs text-muted-foreground">Submissions will show here when candidates take assignments.</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border hover:bg-transparent">
                  <TableHead className="w-[240px] font-bold">Candidate</TableHead>
                  <TableHead className="font-bold">Position</TableHead>
                  <TableHead className="font-bold">Assessment</TableHead>
                  <TableHead className="font-bold">Score</TableHead>
                  <TableHead className="font-bold">Status</TableHead>
                  <TableHead className="text-right font-bold w-[140px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {submissions.map((sub: any) => {
                  const apps = sub.applications;
                  const candidateName = apps?.profiles?.name || "Talent Candidate";
                  const candidateEmail = apps?.profiles?.email || "";
                  const avatar = apps?.profiles?.avatar_url || `https://i.pravatar.cc/80?u=${candidateName}`;
                  const jobTitle = apps?.jobs?.title || "Corporate Position";
                  const score = sub.score !== null ? `${sub.score}%` : "Pending Grading";
                  const passed = sub.passed;

                  return (
                    <TableRow key={sub.id} className="border-b border-border hover:bg-muted/40 transition">
                      <TableCell className="align-middle">
                        <div className="flex items-center gap-3">
                          <div className="min-w-0">
                            <div className="font-semibold text-foreground truncate">{candidateName}</div>
                            <div className="text-[10px] text-muted-foreground truncate">{candidateEmail}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="align-middle text-muted-foreground text-xs">{jobTitle}</TableCell>
                      <TableCell className="align-middle text-muted-foreground text-xs">{sub.assessments?.title || "No Test Available"}</TableCell>
                      <TableCell className="align-middle">
                        {sub.score !== null ? (
                          <div className="flex items-center gap-1.5 font-bold text-sm">
                            {passed ? (
                              <CheckCircle2 className="h-4 w-4 text-success" />
                            ) : (
                              <XCircle className="h-4 w-4 text-destructive" />
                            )}
                            {score}
                          </div>
                        ) : sub.status === "pending_assignment" ? (
                          <span className="text-xs text-muted-foreground italic">No Test Assigned</span>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">In Progress</span>
                        )}
                      </TableCell>
                      <TableCell className="align-middle">
                        <Badge
                          className={`rounded-full px-2 py-0.5 border-transparent font-bold text-[10px] ${
                            sub.status === "evaluated"
                              ? "bg-success/15 text-success"
                              : sub.status === "submitted"
                              ? "bg-info/15 text-info"
                              : sub.status === "pending_assignment"
                              ? "bg-muted text-muted-foreground"
                              : "bg-warning/15 text-warning"
                          }`}
                        >
                          {sub.status === "pending_assignment" ? "No Test" : sub.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right align-middle">
                        {sub.status === "pending_assignment" ? (
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleGenerateAIAssessment(sub)}
                            className="rounded-xl text-xs h-9 shadow-soft bg-primary/90 hover:bg-primary"
                            disabled={generatingFor === sub.id}
                          >
                            {generatingFor === sub.id ? (
                              <div className="flex items-center gap-1"><div className="w-3 h-3 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"/> Generating...</div>
                            ) : (
                              "Generate AI Assessment"
                            )}
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenDetails(sub)}
                            className="rounded-xl text-xs h-9"
                          >
                            View Answers
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Answers Detail Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[540px] rounded-[2rem] border-border shadow-elevate max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-primary" /> Test Submission Details
            </DialogTitle>
          </DialogHeader>

          {selectedSub && (
            <div className="space-y-4 pt-2">
              <div className="p-4 bg-muted/40 rounded-2xl border border-border space-y-1.5">
                <div className="text-sm font-semibold">{selectedSub.applications?.profiles?.name}</div>
                <div className="text-xs text-muted-foreground">Test: {selectedSub.assessments?.title}</div>
                <div className="text-xs text-muted-foreground">Final Score: <span className="font-bold text-foreground">{selectedSub.score}%</span> (Required: {selectedSub.assessments?.passing_score}%)</div>
                <div className="text-xs text-muted-foreground">Feedback: {selectedSub.feedback || "Graded automatically."}</div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"><FileText className="h-4 w-4"/> Candidate Answers</h4>
                {selectedSub.answers && Object.keys(selectedSub.answers).length > 0 ? (
                  <ul className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {Object.entries(selectedSub.answers).map(([key, val]: any) => (
                      <li key={key} className="p-3 bg-muted/20 border border-border rounded-xl space-y-1">
                        <div className="text-xs font-semibold text-muted-foreground">Question ID: {key.substring(0, 8)}</div>
                        <div className="text-xs font-medium text-foreground flex items-center gap-1.5">
                          <CheckCircle className="h-3.5 w-3.5 text-primary shrink-0" />
                          Answered: <span className="font-bold text-primary">{val}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground italic">No answers registered for this session.</p>
                )}
              </div>

              <div className="flex gap-2 mt-2">
                <Button onClick={() => setModalOpen(false)} className="flex-1 rounded-xl h-11 font-semibold shadow-soft" variant="outline">
                  Close Report
                </Button>
                {selectedSub.status === "evaluated" && selectedSub.passed === false && (
                  <Button onClick={() => handleManualOverride(selectedSub)} className="flex-1 rounded-xl h-11 font-semibold shadow-soft bg-warning text-warning-foreground hover:bg-warning/90">
                    Manual Override (Promote)
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
