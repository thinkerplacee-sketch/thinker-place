import { supabase, supabaseUrl } from "@/lib/supabaseClient";
import {
  Briefcase,
  Users,
  FileText,
  ClipboardCheck,
  Video,
  Calendar,
  FileCheck,
  BarChart3,
  Hourglass,
  Edit3,
  CalendarClock,
  Send,
  UserCheck,
  UserX,
  Code,
  ShoppingBag,
  Palette,
  Cloud,
} from "lucide-react";

export interface AdminStats {
  totalJobs: number;
  activeJobs: number;
  totalCandidates: number;
  applicationsReceived: number;
  screeningPending: number;
  assessmentPending: number;
  interviewsScheduled: number;
  offersSent: number;
  hiredCandidates: number;
  rejectedCandidates: number;
}

export interface FunnelStage {
  stage: string;
  value: number;
  pct: number;
  color: string;
}

export interface TopJob {
  title: string;
  dept: string;
  apps: number;
  icon: string;
  tone: string;
}

export interface AtsDistribution {
  label: string;
  value: string;
  color: string;
}

export interface RecentActivity {
  type: string;
  icon: any;
  tone: string;
  title: string;
  strong: string;
  meta: string;
  time: string;
}

export interface AppTimeData {
  date: string;
  count: number;
}

export interface DashboardData {
  stats: AdminStats;
  funnel: FunnelStage[];
  topJobs: TopJob[];
  ats: AtsDistribution[];
  activities: RecentActivity[];
  interviews: any[];
  applicationsOverTime: AppTimeData[];
}

export const dashboardService = {
  async getAdminDashboardData(): Promise<DashboardData> {
    try {
      // 1. Fetch counts for stats cards
      const [
        { count: totalJobs },
        { count: activeJobs },
        { count: totalCandidates },
        { count: applicationsReceived },
        { count: screeningPending },
        { count: assessmentPending },
        { count: interviewsScheduled },
        { count: offersSent },
        { count: hiredCandidates },
        { count: rejectedCandidates },
      ] = await Promise.all([
        supabase.from("jobs").select("*", { count: "exact", head: true }),
        supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "Published"),
        supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("role", "candidate")
          .neq("email", "thinkerplacee@gmail.com"),
        supabase.from("applications").select("*", { count: "exact", head: true }),
        supabase
          .from("applications")
          .select("*", { count: "exact", head: true })
          .eq("status", "Screening"),
        supabase
          .from("applications")
          .select("*", { count: "exact", head: true })
          .eq("status", "Assessment"),
        supabase
          .from("applications")
          .select("*", { count: "exact", head: true })
          .eq("status", "Interview"),
        supabase
          .from("applications")
          .select("*", { count: "exact", head: true })
          .eq("status", "Offer"),
        supabase
          .from("applications")
          .select("*", { count: "exact", head: true })
          .eq("status", "Hired"),
        supabase
          .from("applications")
          .select("*", { count: "exact", head: true })
          .eq("status", "Rejected"),
      ]);

      const stats: AdminStats = {
        totalJobs: totalJobs || 0,
        activeJobs: activeJobs || 0,
        totalCandidates: totalCandidates || 0,
        applicationsReceived: applicationsReceived || 0,
        screeningPending: screeningPending || 0,
        assessmentPending: assessmentPending || 0,
        interviewsScheduled: interviewsScheduled || 0,
        offersSent: offersSent || 0,
        hiredCandidates: hiredCandidates || 0,
        rejectedCandidates: rejectedCandidates || 0,
      };

      // 2. Compute funnel details
      const totalAppsVal = stats.applicationsReceived || 1; // avoid divide by zero
      const funnel: FunnelStage[] = [
        { stage: "Applications", value: stats.applicationsReceived, pct: 100, color: "bg-primary" },
        {
          stage: "Screening",
          value: stats.screeningPending,
          pct: Math.round((stats.screeningPending / totalAppsVal) * 100),
          color: "bg-purple-accent",
        },
        {
          stage: "Assessment",
          value: stats.assessmentPending,
          pct: Math.round((stats.assessmentPending / totalAppsVal) * 100),
          color: "bg-warning",
        },
        {
          stage: "Interview",
          value: stats.interviewsScheduled,
          pct: Math.round((stats.interviewsScheduled / totalAppsVal) * 100),
          color: "bg-success",
        },
        {
          stage: "Offer",
          value: stats.offersSent,
          pct: Math.round((stats.offersSent / totalAppsVal) * 100),
          color: "bg-info",
        },
        {
          stage: "Hired",
          value: stats.hiredCandidates,
          pct: Math.round((stats.hiredCandidates / totalAppsVal) * 100),
          color: "bg-primary/70",
        },
      ];

      // 3. Fetch top job openings by application volume
      const { data: jobsWithApps } = await supabase
        .from("jobs")
        .select(
          `
          title,
          department,
          applications(id)
        `,
        )
        .eq("status", "Published")
        .limit(5);

      const topJobs: TopJob[] = (jobsWithApps || [])
        .map((j: any) => ({
          title: j.title,
          dept: j.department,
          apps: j.applications?.length || 0,
          icon: "Code",
          tone: "bg-primary/10 text-primary",
        }))
        .sort((a, b) => b.apps - a.apps);

      // 4. Compute ATS score distribution
      const { data: scores } = await supabase.from("applications").select("ats_score");

      const totalScores = scores?.length || 1;
      let excelCount = 0,
        goodCount = 0,
        avgCount = 0,
        poorCount = 0,
        veryPoorCount = 0;
      (scores || []).forEach((app: any) => {
        const s = app.ats_score || 0;
        if (s >= 80) excelCount++;
        else if (s >= 60) goodCount++;
        else if (s >= 40) avgCount++;
        else if (s >= 20) poorCount++;
        else veryPoorCount++;
      });

      const ats: AtsDistribution[] = [
        {
          label: "80 - 100 (Excellent)",
          value: `${excelCount} (${Math.round((excelCount / totalScores) * 100)}%)`,
          color: "bg-success",
        },
        {
          label: "60 - 79 (Good)",
          value: `${goodCount} (${Math.round((goodCount / totalScores) * 100)}%)`,
          color: "bg-info",
        },
        {
          label: "40 - 59 (Average)",
          value: `${avgCount} (${Math.round((avgCount / totalScores) * 100)}%)`,
          color: "bg-warning",
        },
        {
          label: "20 - 39 (Poor)",
          value: `${poorCount} (${Math.round((poorCount / totalScores) * 100)}%)`,
          color: "bg-primary",
        },
        {
          label: "0 - 19 (Very Poor)",
          value: `${veryPoorCount} (${Math.round((veryPoorCount / totalScores) * 100)}%)`,
          color: "bg-destructive",
        },
      ];

      // 5. Fetch upcoming interviews
      const { data: dbInterviews } = await supabase
        .from("interviews")
        .select(
          `
          type,
          scheduled_at,
          status,
          applications(
            profiles(name),
            jobs(title)
          )
        `,
        )
        .eq("status", "Scheduled")
        .order("scheduled_at", { ascending: true })
        .limit(4);

      const interviews = (dbInterviews || []).map((iv: any) => {
        const name = iv.applications?.profiles?.name || "Unknown Candidate";
        const title = iv.applications?.jobs?.title || "Unknown Role";
        const dateStr = new Date(iv.scheduled_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
        const timeStr = new Date(iv.scheduled_at).toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        });

        const toneMap: Record<string, string> = {
          Technical: "bg-info/10 text-info",
          HR: "bg-purple-accent/10 text-purple-accent",
          AI: "bg-primary/10 text-primary",
        };

        return {
          name,
          role: title,
          date: dateStr,
          time: timeStr,
          type: iv.type,
          tone: toneMap[iv.type] || "bg-primary/10 text-primary",
        };
      });

      // 6. Fetch recent activities
      const { data: dbLogs } = await supabase
        .from("audit_logs")
        .select(
          `
          action,
          created_at,
          profiles(name)
        `,
        )
        .order("created_at", { ascending: false })
        .limit(5);

      const activities = (dbLogs || []).map((log: any) => {
        const date = new Date(log.created_at);
        const timeDiff = Math.max(1, Math.round((Date.now() - date.getTime()) / 60000));
        const timeLabel =
          timeDiff < 60
            ? `${timeDiff}m ago`
            : timeDiff < 1440
              ? `${Math.round(timeDiff / 60)}h ago`
              : `${Math.round(timeDiff / 1440)}d ago`;

        return {
          type: "log",
          icon: FileText,
          tone: "bg-info/10 text-info",
          title: log.action,
          strong: log.details?.strong || "",
          meta: `by ${log.profiles?.name || "System"}`,
          time: timeLabel,
        };
      });

      // 7. Compute Applications Over Time (Last 7 Days)
      const last7Days = new Date();
      last7Days.setDate(last7Days.getDate() - 6);
      last7Days.setHours(0, 0, 0, 0);

      const { data: recentApps } = await supabase
        .from("applications")
        .select("created_at")
        .gte("created_at", last7Days.toISOString());

      // Initialize 7 buckets
      const dailyCounts: Record<string, number> = {};
      for (let i = 0; i < 7; i++) {
        const d = new Date(last7Days);
        d.setDate(d.getDate() + i);
        dailyCounts[d.toLocaleDateString("en-US", { month: "short", day: "numeric" })] = 0;
      }

      if (recentApps) {
        recentApps.forEach((app: any) => {
          const d = new Date(app.created_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });
          if (dailyCounts[d] !== undefined) {
            dailyCounts[d]++;
          }
        });
      }

      const applicationsOverTime = Object.keys(dailyCounts).map((date) => ({
        date,
        count: dailyCounts[date],
      }));

      return {
        stats,
        funnel,
        topJobs,
        ats,
        activities,
        interviews,
        applicationsOverTime,
      };
    } catch (err: any) {
      console.error("Dashboard database fetch failed:", err);
      throw new Error(err.message || "Failed to load dashboard data");
    }
  },

  /**
   * Generate a rich CSV report from dashboard data
   */
  generateCsvReport(data: DashboardData, dateRange?: { startDate: Date; endDate: Date }): string {
    const dateStr = dateRange
      ? `${dateRange.startDate.toLocaleDateString()} - ${dateRange.endDate.toLocaleDateString()}`
      : new Date().toLocaleDateString();

    const lines: string[] = [];

    // Header
    lines.push(`Thinker Place - Hiring Dashboard Report`);
    lines.push(`Generated: ${new Date().toLocaleString()}`);
    lines.push(`Period: ${dateStr}`);
    lines.push(``);

    // Stats Summary
    lines.push(`HIRING METRICS`);
    lines.push(`Total Jobs,${data.stats.totalJobs}`);
    lines.push(`Active Jobs,${data.stats.activeJobs}`);
    lines.push(`Total Candidates,${data.stats.totalCandidates}`);
    lines.push(`Applications Received,${data.stats.applicationsReceived}`);
    lines.push(`Screening Pending,${data.stats.screeningPending}`);
    lines.push(`Assessment Pending,${data.stats.assessmentPending}`);
    lines.push(`Interviews Scheduled,${data.stats.interviewsScheduled}`);
    lines.push(`Offers Sent,${data.stats.offersSent}`);
    lines.push(`Hired Candidates,${data.stats.hiredCandidates}`);
    lines.push(`Rejected Candidates,${data.stats.rejectedCandidates}`);
    lines.push(``);

    // Funnel Breakdown
    lines.push(`RECRUITMENT FUNNEL`);
    lines.push(`Stage,Count,Percentage`);
    data.funnel.forEach((stage) => {
      lines.push(`${stage.stage},${stage.value},${stage.pct}%`);
    });
    lines.push(``);

    // Top Jobs
    lines.push(`TOP JOB OPENINGS`);
    lines.push(`Position,Department,Applications`);
    data.topJobs.forEach((job) => {
      lines.push(`${job.title},${job.dept},${job.apps}`);
    });
    lines.push(``);

    // ATS Distribution
    lines.push(`ATS SCORE DISTRIBUTION`);
    lines.push(`Range,Count`);
    data.ats.forEach((dist) => {
      lines.push(`${dist.label},${dist.value}`);
    });
    lines.push(``);

    // Recent Activities
    if (data.activities.length > 0) {
      lines.push(`RECENT ACTIVITIES`);
      lines.push(`Activity,Details,Time`);
      data.activities.forEach((activity) => {
        const detail = activity.strong ? `${activity.title} ${activity.strong}` : activity.title;
        lines.push(`"${detail}","${activity.meta}","${activity.time}"`);
      });
    }

    return lines.join("\n");
  },

  /**
   * Filter dashboard data by date range
   */
  filterDataByDateRange(data: DashboardData, startDate: Date, endDate: Date): DashboardData {
    // Filter activities to only include those within the date range
    const filteredActivities = data.activities.filter((activity) => {
      // Parse the time string (e.g., "2m ago", "1h ago", "3d ago")
      const timeStr = activity.time;
      const now = Date.now();
      let activityDate = new Date(now);

      if (timeStr.includes("m ago")) {
        const minutes = parseInt(timeStr);
        activityDate = new Date(now - minutes * 60 * 1000);
      } else if (timeStr.includes("h ago")) {
        const hours = parseInt(timeStr);
        activityDate = new Date(now - hours * 60 * 60 * 1000);
      } else if (timeStr.includes("d ago")) {
        const days = parseInt(timeStr);
        activityDate = new Date(now - days * 24 * 60 * 60 * 1000);
      }

      return activityDate >= startDate && activityDate <= endDate;
    });

    // Filter interviews to only include those within the date range
    const filteredInterviews = data.interviews.filter((interview) => {
      try {
        const interviewDate = new Date(interview.date);
        return interviewDate >= startDate && interviewDate <= endDate;
      } catch {
        return true; // Include if date parsing fails
      }
    });

    return {
      ...data,
      activities: filteredActivities,
      interviews: filteredInterviews,
    };
  },
};
