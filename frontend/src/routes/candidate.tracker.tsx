import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useApplications } from "@/hooks/useApplications";
import { PageHeader, SectionCard, ProgressTimeline } from "@/components/candidate/ui";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/candidate/tracker")({ component: Tracker });

function Tracker() {
  const { applications, isLoading } = useApplications();
  const activeApp = applications && applications.length > 0 ? applications[0] : null;

  const stageNames = ["Applied", "Screening", "Assessment", "Interview", "Offer", "Hired"];
  let currentStageIndex = 0;
  if (activeApp && activeApp.status !== "Rejected") {
    currentStageIndex = stageNames.indexOf(activeApp.status);
    if (currentStageIndex === -1) currentStageIndex = 0;
  } else if (activeApp && activeApp.status === "Rejected") {
    currentStageIndex = -1;
  }

  const generatedStages = stageNames.map((name, i) => {
    let status = "pending";
    if (activeApp?.status === "Rejected") {
      // if rejected, all are done up to a point? Just mark all as pending after applied.
      if (i === 0) status = "done";
    } else {
      if (i < currentStageIndex) status = "done";
      else if (i === currentStageIndex) status = "active";
    }

    let desc = "";
    switch (name) {
      case "Applied":
        desc = "Application submitted successfully.";
        break;
      case "Screening":
        desc = "HR is reviewing your profile and resume.";
        break;
      case "Assessment":
        desc = "Skills assessment phase.";
        break;
      case "Interview":
        desc = "Technical interview with hiring manager.";
        break;
      case "Offer":
        desc = "Awaiting decision / Offer extended.";
        break;
      case "Hired":
        desc = "Welcome aboard!";
        break;
    }

    return {
      label: name,
      date: activeApp ? new Date(activeApp.created_at).toLocaleDateString() : "Pending",
      desc,
      status,
    };
  });

  if (isLoading) {
    return (
      <div className="py-12 text-center space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
        <p className="text-xs text-muted-foreground">Loading tracker...</p>
      </div>
    );
  }

  if (!activeApp) {
    return (
      <div className="space-y-6">
        <PageHeader title="Application Tracker" subtitle="No active applications found." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Application Tracker"
        subtitle={`${activeApp.jobs?.title || "Role"} — ${activeApp.jobs?.department || "Department"}`}
      />

      <SectionCard title="Overall Progress">
        <div className="pt-2 pb-2">
          {activeApp.status === "Rejected" ? (
            <div className="py-6 text-center text-destructive font-semibold">
              Application Rejected
            </div>
          ) : (
            <ProgressTimeline stages={stageNames} current={currentStageIndex} />
          )}
        </div>
      </SectionCard>

      <SectionCard title="Detailed Timeline">
        <ol className="relative">
          {generatedStages.map((s, i) => (
            <li key={s.label} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 pb-6 last:pb-0">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "h-10 w-10 rounded-full grid place-items-center border-2 z-10",
                    s.status === "done" && "bg-success border-success text-success-foreground",
                    s.status === "active" &&
                      "bg-primary border-primary text-primary-foreground ring-4 ring-primary/20 animate-pulse",
                    s.status === "pending" && "bg-card border-border text-muted-foreground",
                  )}
                >
                  {s.status === "done" ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : s.status === "active" ? (
                    <Clock className="h-5 w-5" />
                  ) : (
                    i + 1
                  )}
                </div>
                {i < generatedStages.length - 1 && (
                  <div
                    className={cn(
                      "w-0.5 flex-1 mt-1",
                      s.status === "done" ? "bg-success" : "bg-border",
                    )}
                  />
                )}
              </div>
              <Card
                className={cn(
                  "rounded-2xl border-border shadow-soft mb-0",
                  s.status === "active" && "ring-2 ring-primary/20",
                )}
              >
                <CardContent className="p-4 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="font-semibold">{s.label}</div>
                      {s.status === "active" && (
                        <Badge
                          className="bg-primary text-primary-foreground rounded-full text-[10px] border-transparent"
                          variant="outline"
                        >
                          In Progress
                        </Badge>
                      )}
                      {s.status === "done" && (
                        <Badge
                          className="bg-success/10 text-success rounded-full text-[10px] border-success/20"
                          variant="outline"
                        >
                          Completed
                        </Badge>
                      )}
                      {s.status === "pending" && (
                        <Badge variant="outline" className="rounded-full text-[10px]">
                          Pending
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">{s.date}</div>
                    <div className="text-sm mt-2">{s.desc}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
      </SectionCard>
    </div>
  );
}
