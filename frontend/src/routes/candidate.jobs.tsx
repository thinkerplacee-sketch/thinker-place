import { createFileRoute, Link, useRouter, Outlet, useRouterState } from "@tanstack/react-router";
import * as React from "react";
import { useJobs } from "@/hooks/useJobs";
import { useApplications } from "@/hooks/useApplications";
import { authService } from "@/services/authService";
import { PageHeader, SectionCard } from "@/components/candidate/ui";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Briefcase, Bookmark, Filter, Code, Sparkles } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/candidate/jobs")({ component: Jobs });

function JobCard({ j, onApply }: { j: any; onApply: (id: string) => void }) {
  return (
    <Card className="rounded-2xl border-border shadow-soft hover:shadow-elevate transition group">
      <CardContent className="p-5">
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
          <div className="h-12 w-12 rounded-xl grid place-items-center shrink-0 bg-primary/10 text-primary">
            <Code className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="font-semibold truncate">{j.title}</div>
              {j.status === "Published" && (
                <Badge
                  className="rounded-full bg-success/15 text-success border-transparent h-5 text-[10px]"
                  variant="outline"
                >
                  Active
                </Badge>
              )}
            </div>
            <div className="text-xs text-muted-foreground">{j.department}</div>
          </div>
          <button className="grid h-8 w-8 place-items-center rounded-lg hover:bg-muted">
            <Bookmark className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {j.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Briefcase className="h-3.5 w-3.5" />
            {j.experience_level}
          </span>
          <Badge variant="outline" className="rounded-full text-[10px]">
            {j.type}
          </Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {j.requirements &&
            j.requirements.split(",").map((s: string) => (
              <Badge key={s} variant="secondary" className="rounded-full text-[10px]">
                {s.trim()}
              </Badge>
            ))}
        </div>
        <div className="mt-4 pt-4 border-t border-border grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="text-sm font-bold text-success truncate">
            {j.salary_range || "Market Rate"}
          </div>
          <div className="flex gap-2 shrink-0">
            <Link to="/candidate/jobs/$jobId" params={{ jobId: j.id }}>
              <Button size="sm" variant="outline" className="rounded-xl">
                View
              </Button>
            </Link>
            <Button size="sm" onClick={() => onApply(j.id)} className="rounded-xl">
              Apply
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Jobs() {
  const routerState = useRouterState();
  const isExact = routerState.location.pathname.replace(/\/$/, "") === "/candidate/jobs";

  const [searchQuery, setSearchQuery] = React.useState("");
  const [currentUser, setCurrentUser] = React.useState<any>(null);

  React.useEffect(() => {
    authService.getCurrentSessionProfile().then((profile) => {
      if (profile && profile.role === "candidate") {
        setCurrentUser(profile);
      }
    });
  }, []);

  const { jobs, isLoading } = useJobs({
    search: searchQuery || undefined,
  });

  const { apply, applications } = useApplications(
    currentUser ? { candidateId: currentUser.id } : undefined,
  );

  const router = useRouter();

  const handleApply = (jobId: string) => {
    router.navigate({ to: "/candidate/apply/$jobId", params: { jobId } });
  };

  // Only show published jobs to candidates
  const activeJobs = jobs.filter((j) => j.status === "Published");

  if (!isExact) {
    return <Outlet />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Portal"
        subtitle="Discover open opportunities matched to your profile."
      />

      {/* Search Bar */}
      <Card className="rounded-2xl border-border shadow-soft">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search jobs, skills or departments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-11 rounded-xl"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <SectionCard title="Active Openings">
        {isLoading ? (
          <div className="py-12 text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto" />
            <p className="text-xs text-muted-foreground">Loading job directory...</p>
          </div>
        ) : activeJobs.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="h-10 w-10 bg-muted rounded-xl mx-auto grid place-items-center text-muted-foreground">
              <Briefcase className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-xs">No active positions open</h4>
              <p className="text-[11px] text-muted-foreground">
                Check back later or search for other opportunities.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeJobs.map((j) => (
              <JobCard key={j.id} j={j} onApply={handleApply} />
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
