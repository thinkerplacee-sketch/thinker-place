import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useApplications } from "@/hooks/useApplications";
import { resumeService } from "@/services/resumeService";
import { resumeAIService, ResumeAIAnalysisData } from "@/services/resumeAIService";
import { assessmentService } from "@/services/assessmentService";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Sparkles,
  FileText,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Award,
  ArrowUpRight,
  Brain,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/resume-screening")({
  component: AdminResumeScreening,
});

function AdminResumeScreening() {
  const { applications, isLoading, error, updateStatus, updateAtsScore } = useApplications();

  const [scanningApps, setScanningApps] = React.useState<Record<string, boolean>>({});

  // Analysis Details modal
  const [selectedAnalysis, setSelectedAnalysis] = React.useState<ResumeAIAnalysisData | null>(null);
  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [detailsLoading, setDetailsLoading] = React.useState(false);
  const [selectedApp, setSelectedApp] = React.useState<any>(null);

  const handleRunScan = async (app: any) => {
    setScanningApps((prev) => ({ ...prev, [app.id]: true }));
    try {
      const resume = await resumeService.getResumeByApplicationId(app.id);
      if (!resume) {
        toast.error("No resume found for this application.");
        return;
      }

      const report = await resumeAIService.analyzeResume(resume.id, app.job_id);
      await updateAtsScore({ id: app.id, score: report.ats_score });

      if (report.ats_score >= 60 && app.status === "Applied") {
        await updateStatus({ id: app.id, status: "Assessment" });

        try {
          const assessments = await assessmentService.getAssessmentsByJob(app.job_id);
          if (assessments && assessments.length > 0) {
            await assessmentService.createSubmission(assessments[0].id, app.id);
          }
        } catch (e) {
          console.error("Failed to assign assessment", e);
        }

        toast.success(`Match found (${report.ats_score}%)! Candidate promoted to Assessment.`);
      } else {
        toast.success(`Scan complete. ATS Score: ${report.ats_score}%`);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to scan resume.");
    } finally {
      setScanningApps((prev) => ({ ...prev, [app.id]: false }));
    }
  };

  const handleViewDetails = async (app: any) => {
    setSelectedApp(app);
    setDetailsLoading(true);
    setDetailsOpen(true);

    try {
      const resume = await resumeService.getResumeByApplicationId(app.id);
      if (resume) {
        const report = await resumeAIService.getAnalysisByResumeId(resume.id);
        setSelectedAnalysis(report);
      } else {
        setSelectedAnalysis(null);
      }
    } catch (err) {
      setSelectedAnalysis(null);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleAcceptStatus = async (appId: string, jobId: string) => {
    try {
      await updateStatus({ id: appId, status: "Assessment" });

      try {
        const assessments = await assessmentService.getAssessmentsByJob(jobId);
        if (assessments && assessments.length > 0) {
          await assessmentService.createSubmission(assessments[0].id, appId);
        }
      } catch (e) {
        console.error("Failed to assign assessment", e);
      }

      toast.success("Candidate status updated to Assessment stage.");
      setDetailsOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to progress candidate.");
    }
  };

  const handleRejectStatus = async (appId: string) => {
    try {
      await updateStatus({ id: appId, status: "Rejected" });
      toast.error("Candidate status updated to Rejected.");
      setDetailsOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to reject candidate.");
    }
  };

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
          <Brain className="h-7 w-7 text-primary" /> AI Resume Screening
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Scan application resumes against job requirements to calculate ATS score alignments
          automatically.
        </p>
      </div>

      {/* Table Content */}
      <div className="rounded-[2rem] border border-border shadow-soft bg-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
            <p className="text-xs text-muted-foreground">Loading applications...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-2 text-destructive">
            <ShieldAlert className="h-8 w-8 mx-auto" />
            <p className="text-sm font-semibold">Failed to fetch application submissions.</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="p-16 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-xl bg-muted grid place-items-center text-muted-foreground">
              <FileText className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-sm">No applications submitted</h3>
              <p className="text-xs text-muted-foreground">
                Submissions will appear here when candidates apply for openings.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border hover:bg-transparent">
                  <TableHead className="w-[240px] font-bold">Candidate</TableHead>
                  <TableHead className="font-bold">Applied Position</TableHead>
                  <TableHead className="font-bold">ATS Score</TableHead>
                  <TableHead className="font-bold">Application Status</TableHead>
                  <TableHead className="text-right font-bold w-[220px]">
                    Recruitment Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((app) => {
                  const score = app.ats_score || 0;

                  return (
                    <TableRow
                      key={app.id}
                      className="border-b border-border hover:bg-muted/40 transition cursor-pointer"
                      onClick={() => handleViewDetails(app)}
                    >
                      <TableCell className="align-middle">
                        <div className="flex items-center gap-3">
                          <div className="min-w-0">
                            <div className="font-semibold text-foreground truncate">
                              {app.profiles?.name || "Unnamed"}
                            </div>
                            <div className="text-[10px] text-muted-foreground truncate">
                              {app.profiles?.email}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="align-middle text-muted-foreground">
                        <div className="font-medium text-foreground text-xs">{app.jobs?.title}</div>
                        <div className="text-[10px]">{app.jobs?.department}</div>
                      </TableCell>
                      <TableCell className="align-middle">
                        {score > 0 ? (
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${
                                score >= 80 ? "bg-success" : score >= 60 ? "bg-info" : "bg-warning"
                              }`}
                            />
                            <span className="font-bold text-sm">{score}%</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">Pending Scan</span>
                        )}
                      </TableCell>
                      <TableCell className="align-middle">
                        <Badge
                          className={`rounded-full px-2 py-0.5 border-transparent font-bold text-[10px] ${
                            app.status === "Hired"
                              ? "bg-success/15 text-success"
                              : app.status === "Rejected"
                                ? "bg-destructive/15 text-destructive"
                                : "bg-primary/15 text-primary"
                          }`}
                        >
                          {app.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right align-middle">
                        <div className="flex items-center justify-end gap-2">
                          {score > 0 && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewDetails(app);
                              }}
                              className="rounded-xl text-xs gap-1 h-9"
                            >
                              Details <ArrowUpRight className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          {score === 0 && (
                            <Button
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRunScan(app);
                              }}
                              disabled={scanningApps[app.id]}
                              className="rounded-xl text-xs gap-1 h-9 bg-primary/10 text-primary hover:bg-primary/20"
                            >
                              <Brain className="h-3.5 w-3.5" />
                              {scanningApps[app.id] ? "Scanning..." : "Run AI Scan"}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* AI Detail Assessment Report Dialog Modal */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="sm:max-w-[580px] rounded-[2rem] border-border shadow-elevate max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              ThinkerAI Screening Report
            </DialogTitle>
          </DialogHeader>

          {detailsLoading ? (
            <div className="py-12 text-center space-y-4">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
              <p className="text-xs text-muted-foreground">Retrieving analysis report details...</p>
            </div>
          ) : !selectedAnalysis ? (
            <div className="py-8 text-center text-muted-foreground space-y-2">
              <AlertCircle className="h-8 w-8 mx-auto text-warning" />
              <p className="text-sm font-semibold">No report found.</p>
              <p className="text-xs">Click Screen Profile to scan the resume first.</p>
            </div>
          ) : (
            <div className="space-y-5 pt-2">
              {/* Score Header */}
              <div className="grid grid-cols-[80px_minmax(0,1fr)] items-center gap-4 p-4 bg-muted/30 rounded-2xl border border-border">
                <div className="h-16 w-16 rounded-xl bg-primary/15 text-primary grid place-items-center font-bold text-xl">
                  {selectedAnalysis.ats_score}%
                </div>
                <div>
                  <div className="font-bold text-sm">{selectedApp?.profiles?.name}</div>
                  <div className="text-xs text-muted-foreground">
                    Recommendation:{" "}
                    <span className="font-semibold text-primary">
                      {selectedAnalysis.recommendation}
                    </span>
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div className="space-y-1.5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Brain className="h-4 w-4" /> AI Summary
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {selectedAnalysis.summary}
                </p>
              </div>

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <Award className="h-4 w-4 text-success" /> Strengths
                  </h4>
                  <ul className="space-y-1 text-xs text-muted-foreground list-disc pl-4">
                    {selectedAnalysis.strengths.map((str, i) => (
                      <li key={i}>{str}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <AlertCircle className="h-4 w-4 text-warning" /> Gap Areas
                  </h4>
                  <ul className="space-y-1 text-xs text-muted-foreground list-disc pl-4">
                    {selectedAnalysis.weaknesses.map((wk, i) => (
                      <li key={i}>{wk}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Missing Skills */}
              {selectedAnalysis.missing_skills.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
                    Missing Requirements
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedAnalysis.missing_skills.map((skill, i) => (
                      <Badge
                        key={i}
                        variant="outline"
                        className="rounded-full text-[10px] border-destructive/20 text-destructive bg-destructive/5 font-semibold"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Footer */}
              <div className="pt-4 border-t border-border flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleRejectStatus(selectedApp.id)}
                  className="rounded-xl flex-1 text-destructive hover:bg-destructive/10 border-destructive/20"
                >
                  Reject Application
                </Button>
                <Button
                  onClick={() => handleAcceptStatus(selectedApp.id, selectedApp.job_id)}
                  className="rounded-xl flex-1 shadow-soft"
                >
                  Progress to Test Stage
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
