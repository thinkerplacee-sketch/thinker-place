import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import * as React from "react";
import { useJobs } from "@/hooks/useJobs";
import { useApplications } from "@/hooks/useApplications";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SectionCard } from "@/components/candidate/ui";
import {
  MapPin,
  Briefcase,
  Bookmark,
  Share2,
  Building2,
  CheckCircle2,
  ArrowLeft,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/candidate/jobs/$jobId")({ component: JobDetails });

function JobDetails() {
  const { jobId } = Route.useParams();
  const { jobs, isLoading } = useJobs();
  const { apply, applications } = useApplications();

  const job = jobs.find((j) => j.id === jobId);

  const router = useRouter();

  const handleApply = async () => {
    if (!job) return;

    // Check if already applied
    const alreadyApplied = applications.some((app) => app.job_id === job.id);
    if (alreadyApplied) {
      toast.warning("You have already submitted an application for this position.");
      return;
    }

    router.navigate({ to: "/candidate/apply/$jobId", params: { jobId: job.id || "" } });
  };

  if (isLoading) {
    return (
      <div className="py-24 text-center space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
        <p className="text-xs text-muted-foreground">Loading position description...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="py-24 text-center space-y-4 max-w-xl mx-auto">
        <ShieldAlert className="h-12 w-12 text-destructive mx-auto" />
        <h3 className="font-bold text-lg">Job Posting Not Found</h3>
        <p className="text-xs text-muted-foreground">
          The requested posting may have been archived or removed by the HR administrator.
        </p>
        <Link to="/candidate/jobs">
          <Button variant="outline" className="rounded-xl mt-2">
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to job board
          </Button>
        </Link>
      </div>
    );
  }

  const alreadyApplied = applications.some((app) => app.job_id === job.id);

  return (
    <div className="space-y-6">
      <Link
        to="/candidate/jobs"
        className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
      >
        <ArrowLeft className="h-4 w-4" /> Back to jobs
      </Link>

      {/* Hero */}
      <Card className="rounded-2xl border-border shadow-soft overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-primary via-purple-accent to-info" />
        <CardContent className="pt-0 pb-6 px-6">
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-4 -mt-10">
            <div className="h-20 w-20 rounded-2xl bg-card shadow-elevate border-4 border-card grid place-items-center text-primary">
              <Building2 className="h-9 w-9" />
            </div>
            <div className="pb-2 min-w-0">
              <h1 className="text-2xl font-bold truncate">{job.title}</h1>
              <p className="text-sm text-muted-foreground">{job.department}</p>
            </div>
            <div className="flex gap-2 shrink-0 pb-2">
              <Button variant="outline" size="icon" className="rounded-xl">
                <Bookmark className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" className="rounded-xl">
                <Share2 className="h-4 w-4" />
              </Button>
              <Button onClick={handleApply} disabled={alreadyApplied} className="rounded-xl">
                {alreadyApplied ? "Applied" : "Apply Now"}
              </Button>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {job.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Briefcase className="h-4 w-4" />
              {job.experience_level}
            </span>
            <Badge
              className="rounded-full bg-success/10 text-success border-success/20"
              variant="outline"
            >
              {job.salary_range || "Market Rate"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <SectionCard title="About the Role">
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {job.description}
            </p>
          </SectionCard>

          <SectionCard title="Requirements & Required Skills">
            <ul className="space-y-2 text-sm">
              {job.requirements.split(",").map((r) => (
                <li key={r} className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success mt-0.5 shrink-0" />
                  <span>{r.trim()}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>

        <div className="space-y-4">
          <SectionCard title="About Company">
            <div className="text-sm text-muted-foreground">
              THINKER PLACE is an AI-powered enterprise HR automation platform designed to make
              career transitions and recruitment workflows efficient.
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
