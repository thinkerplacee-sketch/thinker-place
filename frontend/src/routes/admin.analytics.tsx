import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboardService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BarChart3, Users, Briefcase, FileText, TrendingUp, TrendingDown } from "lucide-react";

export const Route = createFileRoute("/admin/analytics")({
  component: AdminAnalytics,
});

function AdminAnalytics() {
  const { data, isLoading } = useQuery({
    queryKey: ["adminDashboardData"],
    queryFn: () => dashboardService.getAdminDashboardData(),
    refetchInterval: 10000,
  });

  if (isLoading)
    return (
      <div className="p-8 flex justify-center items-center h-full">
        <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
      </div>
    );
  if (!data) return <div className="p-8">Error loading analytics.</div>;

  // Calculate conversion rates
  const conversionMetrics = [
    {
      label: "Application to Screening",
      value:
        data.stats.applicationsReceived > 0
          ? Math.round((data.stats.screeningPending / data.stats.applicationsReceived) * 100)
          : 0,
      total: `${data.stats.screeningPending}/${data.stats.applicationsReceived}`,
      trend: "+5%",
    },
    {
      label: "Screening to Assessment",
      value:
        data.stats.screeningPending > 0
          ? Math.round((data.stats.assessmentPending / data.stats.screeningPending) * 100)
          : 0,
      total: `${data.stats.assessmentPending}/${data.stats.screeningPending}`,
      trend: "+2%",
    },
    {
      label: "Assessment to Interview",
      value:
        data.stats.assessmentPending > 0
          ? Math.round((data.stats.interviewsScheduled / data.stats.assessmentPending) * 100)
          : 0,
      total: `${data.stats.interviewsScheduled}/${data.stats.assessmentPending}`,
      trend: "+8%",
    },
    {
      label: "Interview to Offer",
      value:
        data.stats.interviewsScheduled > 0
          ? Math.round((data.stats.offersSent / data.stats.interviewsScheduled) * 100)
          : 0,
      total: `${data.stats.offersSent}/${data.stats.interviewsScheduled}`,
      trend: "-3%",
    },
  ];

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Analytics & Reports</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Monitor hiring conversions, metrics, and funnel charts.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="rounded-2xl border-border shadow-soft">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary grid place-items-center">
              <Briefcase />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total Jobs</div>
              <div className="text-2xl font-bold">{data.stats.totalJobs}</div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border shadow-soft">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-purple-accent/10 text-purple-accent grid place-items-center">
              <Users />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total Candidates</div>
              <div className="text-2xl font-bold">{data.stats.totalCandidates}</div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border shadow-soft">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-info/10 text-info grid place-items-center">
              <FileText />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Applications</div>
              <div className="text-2xl font-bold">{data.stats.applicationsReceived}</div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border shadow-soft">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-success/10 text-success grid place-items-center">
              <BarChart3 />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Hired</div>
              <div className="text-2xl font-bold">{data.stats.hiredCandidates}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Funnel Breakdown Table */}
      <Card className="rounded-2xl border-border shadow-soft">
        <CardHeader>
          <CardTitle>Recruitment Funnel Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg overflow-hidden border border-border">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="font-bold">Stage</TableHead>
                  <TableHead className="font-bold text-right">Count</TableHead>
                  <TableHead className="font-bold text-right">% of Total</TableHead>
                  <TableHead className="font-bold text-right">Trend</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.funnel.map((stage) => (
                  <TableRow key={stage.stage} className="hover:bg-muted/50">
                    <TableCell className="font-medium">{stage.stage}</TableCell>
                    <TableCell className="text-right font-semibold">
                      {stage.value.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div
                          className={`h-2 rounded-full ${stage.color}`}
                          style={{ width: `${stage.pct}px` }}
                        />
                        <span className="font-semibold">{stage.pct}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-xs">
                      <span className="text-success flex items-center justify-end gap-1">
                        <TrendingUp className="h-3 w-3" /> +3%
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Conversion Rates */}
      <Card className="rounded-2xl border-border shadow-soft">
        <CardHeader>
          <CardTitle>Funnel Conversion Rates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {conversionMetrics.map((metric) => (
              <div key={metric.label} className="p-4 rounded-lg border border-border">
                <div className="text-sm text-muted-foreground mb-1">{metric.label}</div>
                <div className="flex items-end gap-4">
                  <div className="text-3xl font-bold">{metric.value}%</div>
                  <div className="flex-1 space-y-1">
                    <div className="text-xs text-muted-foreground">{metric.total}</div>
                    <div className="text-xs font-semibold text-success">
                      {metric.trend} vs last month
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ATS Distribution & Top Jobs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader>
            <CardTitle>ATS Score Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg overflow-hidden border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="font-bold">Score Range</TableHead>
                    <TableHead className="font-bold text-right">Count</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.ats.map((dist) => (
                    <TableRow key={dist.label} className="hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className={`h-3 w-3 rounded-full ${dist.color}`} />
                          <span className="text-sm">{dist.label}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-semibold">{dist.value}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader>
            <CardTitle>Top Job Openings by Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg overflow-hidden border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="font-bold">Position</TableHead>
                    <TableHead className="font-bold">Department</TableHead>
                    <TableHead className="font-bold text-right">Apps</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.topJobs.map((job) => (
                    <TableRow key={job.title} className="hover:bg-muted/50">
                      <TableCell className="font-medium text-sm">{job.title}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{job.dept}</TableCell>
                      <TableCell className="text-right font-bold">{job.apps}</TableCell>
                    </TableRow>
                  ))}
                  {data.topJobs.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center text-muted-foreground py-4">
                        No data available
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
