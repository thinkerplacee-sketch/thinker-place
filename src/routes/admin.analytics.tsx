import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboardService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Users, Briefcase, FileText } from "lucide-react";

export const Route = createFileRoute("/admin/analytics")({
  component: AdminAnalytics,
});

function AdminAnalytics() {
  const { data, isLoading } = useQuery({
    queryKey: ["adminDashboardData"],
    queryFn: () => dashboardService.getAdminDashboardData(),
    refetchInterval: 10000,
  });

  if (isLoading) return <div className="p-8 flex justify-center items-center h-full"><div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div></div>;
  if (!data) return <div className="p-8">Error loading analytics.</div>;

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Analytics & Reports</h1>
        <p className="text-sm text-muted-foreground mt-1">Monitor hiring conversions, metrics, and funnel charts.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="rounded-2xl border-border shadow-soft">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary grid place-items-center"><Briefcase /></div>
            <div><div className="text-sm text-muted-foreground">Total Jobs</div><div className="text-2xl font-bold">{data.stats.totalJobs}</div></div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border shadow-soft">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-purple-accent/10 text-purple-accent grid place-items-center"><Users /></div>
            <div><div className="text-sm text-muted-foreground">Total Candidates</div><div className="text-2xl font-bold">{data.stats.totalCandidates}</div></div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border shadow-soft">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-info/10 text-info grid place-items-center"><FileText /></div>
            <div><div className="text-sm text-muted-foreground">Applications</div><div className="text-2xl font-bold">{data.stats.applicationsReceived}</div></div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border shadow-soft">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-success/10 text-success grid place-items-center"><BarChart3 /></div>
            <div><div className="text-sm text-muted-foreground">Hired</div><div className="text-2xl font-bold">{data.stats.hiredCandidates}</div></div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader><CardTitle>ATS Score Distribution</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.ats.map(a => (
                <div key={a.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`h-3 w-3 rounded-full ${a.color}`} />
                    <span className="text-sm">{a.label}</span>
                  </div>
                  <span className="font-semibold">{a.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader><CardTitle>Top Jobs by Applications</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.topJobs.map(job => (
                <div key={job.title} className="flex justify-between items-center pb-2 border-b border-border last:border-0">
                  <div>
                    <div className="font-medium text-sm">{job.title}</div>
                    <div className="text-xs text-muted-foreground">{job.dept}</div>
                  </div>
                  <div className="font-bold text-lg">{job.apps} <span className="text-xs font-normal text-muted-foreground">apps</span></div>
                </div>
              ))}
              {data.topJobs.length === 0 && <div className="text-sm text-muted-foreground">No data available</div>}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
