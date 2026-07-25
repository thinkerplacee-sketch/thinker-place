import { createFileRoute, Link } from "@tanstack/react-router";
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboardService";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Briefcase, Users, FileText, ClipboardCheck, Video, Calendar,
  FileCheck, BarChart3, TrendingUp, Bell, Mail, ChevronRight,
  ChevronDown, Sparkles, Hourglass, Edit3, CalendarClock, Send,
  UserCheck, UserX, Code, ShoppingBag, Palette, Cloud, ArrowRight, Download
} from "lucide-react";

export const Route = createFileRoute("/admin/")({
  component: AdminIndexComponent,
});

const iconMap: Record<string, any> = {
  Code,
  ShoppingBag,
  Palette,
  BarChart3,
  Cloud,
  Briefcase,
  Users,
  FileText,
  ClipboardCheck,
  Video,
  Calendar,
  FileCheck,
  TrendingUp,
  Bell,
  Mail,
  Hourglass,
  Edit3,
  CalendarClock,
  Send,
  UserCheck,
  UserX,
};

function AdminIndexComponent() {
  const [currentUser] = React.useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("admin_user");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {}
      }
    }
    return { name: "Rahul Sharma", email: "admin@acmetech.com" };
  });

  const { data, isLoading } = useQuery({
    queryKey: ["adminDashboardData"],
    queryFn: () => dashboardService.getAdminDashboardData(),
    refetchInterval: 5000, // Auto refresh every 5 seconds for realtime experience
  });

  // Safe fallback to mock data structure
  const d = data || {
    stats: {
      totalJobs: 24,
      activeJobs: 16,
      totalCandidates: 1248,
      applicationsReceived: 856,
      screeningPending: 128,
      assessmentPending: 94,
      interviewsScheduled: 36,
      offersSent: 12,
      hiredCandidates: 18,
      rejectedCandidates: 241,
    },
    funnel: [
      { stage: "Applications", value: 856, pct: 100, color: "bg-primary" },
      { stage: "Screening", value: 342, pct: 40, color: "bg-purple-accent" },
      { stage: "Assessment", value: 148, pct: 17, color: "bg-warning" },
      { stage: "Interview", value: 54, pct: 6, color: "bg-success" },
      { stage: "Offer", value: 12, pct: 1.4, color: "bg-info" },
      { stage: "Hired", value: 18, pct: 2.1, color: "bg-primary/70" },
    ],
    topJobs: [
      { title: "Full Stack Developer", dept: "Engineering", apps: 48, icon: "Code", tone: "bg-primary/10 text-primary" },
      { title: "Product Manager", dept: "Product", apps: 32, icon: "ShoppingBag", tone: "bg-warning/15 text-warning" },
      { title: "UI/UX Designer", dept: "Design", apps: 28, icon: "Palette", tone: "bg-purple-accent/10 text-purple-accent" },
      { title: "Data Analyst", dept: "Data", apps: 26, icon: "BarChart3", tone: "bg-info/10 text-info" },
      { title: "DevOps Engineer", dept: "Engineering", apps: 24, icon: "Cloud", tone: "bg-success/10 text-success" },
    ],
    ats: [
      { label: "80 - 100 (Excellent)", value: "312 (25%)", color: "bg-success" },
      { label: "60 - 79 (Good)", value: "496 (40%)", color: "bg-info" },
      { label: "40 - 59 (Average)", value: "328 (26%)", color: "bg-warning" },
      { label: "20 - 39 (Poor)", value: "92 (7%)", color: "bg-primary" },
      { label: "0 - 19 (Very Poor)", value: "20 (2%)", color: "bg-destructive" },
    ],
    activities: [
      { icon: FileText, tone: "bg-info/10 text-info", title: "New application received for", strong: "Full Stack Developer", meta: "by Priya Singh", time: "2m ago" },
      { icon: Edit3, tone: "bg-warning/15 text-warning", title: "Assessment completed by", strong: "Rohit Kumar", meta: "for Product Manager", time: "15m ago" },
      { icon: Calendar, tone: "bg-purple-accent/10 text-purple-accent", title: "Interview scheduled with", strong: "Ananya Das", meta: "for UI/UX Designer", time: "1h ago" },
      { icon: Send, tone: "bg-primary/10 text-primary", title: "Offer sent to", strong: "Vikram Patel", meta: "for DevOps Engineer", time: "3h ago" },
      { icon: UserCheck, tone: "bg-success/10 text-success", title: "Candidate hired", strong: "Sneha Iyer", meta: "for Data Analyst", time: "5h ago" },
    ],
    interviews: [
      { name: "Arjun Mehta", role: "Senior Developer", date: "May 31, 2025", time: "11:00 AM", type: "Technical", tone: "bg-info/10 text-info" },
      { name: "Neha Verma", role: "Product Manager", date: "May 31, 2025", time: "02:00 PM", type: "HR Interview", tone: "bg-purple-accent/10 text-purple-accent" },
      { name: "Rohit Kumar", role: "Data Analyst", date: "Jun 1, 2025", time: "10:00 AM", type: "AI Interview", tone: "bg-primary/10 text-primary" },
      { name: "Priya Singh", role: "UI/UX Designer", date: "Jun 1, 2025", time: "03:30 PM", type: "Technical", tone: "bg-info/10 text-info" },
    ],
  };

  const primaryStats = [
    { label: "Total Jobs", value: String(d.stats.totalJobs), trend: "+12%", icon: Briefcase, tone: "bg-primary/10 text-primary" },
    { label: "Active Jobs", value: String(d.stats.activeJobs), trend: "+14%", icon: Briefcase, tone: "bg-success/10 text-success" },
    { label: "Total Candidates", value: String(d.stats.totalCandidates.toLocaleString()), trend: "+18%", icon: Users, tone: "bg-purple-accent/10 text-purple-accent" },
    { label: "Applications Received", value: String(d.stats.applicationsReceived.toLocaleString()), trend: "+22%", icon: FileText, tone: "bg-info/10 text-info" },
  ];

  const secondaryStats = [
    { label: "Screening Pending", value: String(d.stats.screeningPending), icon: Hourglass, tone: "bg-warning/15 text-warning" },
    { label: "Assessment Pending", value: String(d.stats.assessmentPending), icon: Edit3, tone: "bg-purple-accent/10 text-purple-accent" },
    { label: "Interviews Scheduled", value: String(d.stats.interviewsScheduled), icon: CalendarClock, tone: "bg-info/10 text-info" },
    { label: "Offers Sent", value: String(d.stats.offersSent), icon: Send, tone: "bg-primary/10 text-primary" },
    { label: "Hired Candidates", value: String(d.stats.hiredCandidates), icon: UserCheck, tone: "bg-success/10 text-success" },
    { label: "Rejected Candidates", value: String(d.stats.rejectedCandidates), icon: UserX, tone: "bg-destructive/10 text-destructive" },
  ];

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      {/* Welcome */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl font-bold">Welcome back, {currentUser.name.split(" ")[0]}! 👋</h1>
          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
            Here's what's happening with your hiring pipeline today.
            {isLoading && <span className="h-2 w-2 rounded-full bg-primary animate-ping" />}
          </p>
        </div>
        <div className="hidden md:flex gap-2 shrink-0">
          <Button variant="outline" className="rounded-xl gap-2"><Calendar className="h-4 w-4"/> May 24 – May 30, 2025 <ChevronDown className="h-4 w-4"/></Button>
          <Button variant="outline" className="rounded-xl gap-2"><Download className="h-4 w-4"/> Export Report</Button>
        </div>
      </div>

      {/* Primary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {primaryStats.map((s) => (
          <Card key={s.label} className="rounded-2xl border-border shadow-soft hover:shadow-elevate transition cursor-pointer group">
            <CardContent className="p-5">
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                <div className={`h-11 w-11 rounded-xl grid place-items-center shrink-0 ${s.tone}`}><s.icon className="h-5 w-5"/></div>
                <div className="min-w-0">
                  <div className="text-xs text-muted-foreground font-medium truncate">{s.label}</div>
                  <div className="text-2xl font-bold">{s.value}</div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 transition"/>
              </div>
              <div className="mt-2 text-xs font-semibold text-success flex items-center gap-1"><TrendingUp className="h-3 w-3"/> {s.trend} <span className="font-normal text-muted-foreground">vs last month</span></div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {secondaryStats.map((s) => (
          <Card key={s.label} className="rounded-2xl border-border shadow-soft">
            <CardContent className="p-4">
              <div className={`h-10 w-10 rounded-xl grid place-items-center ${s.tone} mb-3`}><s.icon className="h-5 w-5"/></div>
              <div className="text-xs text-muted-foreground truncate">{s.label}</div>
              <div className="text-xl font-bold">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Row: Funnel, chart, activities */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <Card className="rounded-2xl border-border shadow-soft">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Hiring Funnel</h3>
              <Button variant="outline" size="sm" className="h-8 rounded-lg text-xs gap-1">This Month <ChevronDown className="h-3 w-3"/></Button>
            </div>
            <div className="space-y-2">
              {d.funnel.map((f, i) => (
                <div key={f.stage} className="grid grid-cols-[80px_minmax(0,1fr)_50px] items-center gap-3 text-xs">
                  <span className="text-muted-foreground font-medium truncate">{f.stage}</span>
                  <div className="relative h-8">
                    <div
                      className={`absolute top-0 h-8 ${f.color} rounded-md grid place-items-center text-white font-bold text-xs`}
                      style={{ width: `${100 - i * 12}%`, left: `${i * 6}%` }}
                    >
                      {f.value}
                    </div>
                  </div>
                  <span className="text-right font-semibold">{f.pct}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border shadow-soft">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Applications Over Time</h3>
              <Button variant="outline" size="sm" className="h-8 rounded-lg text-xs gap-1">This Week <ChevronDown className="h-3 w-3"/></Button>
            </div>
            <div className="h-52 relative">
              <svg viewBox="0 0 300 180" className="w-full h-full">
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.55 0.22 265)" stopOpacity="0.3"/>
                    <stop offset="100%" stopColor="oklch(0.55 0.22 265)" stopOpacity="0"/>
                  </linearGradient>
                </defs>
                <path d="M20,140 L60,110 L100,120 L140,90 L180,70 L220,80 L260,50 L280,60" fill="none" stroke="oklch(0.55 0.22 265)" strokeWidth="2.5"/>
                <path d="M20,140 L60,110 L100,120 L140,90 L180,70 L220,80 L260,50 L280,60 L280,180 L20,180 Z" fill="url(#g)"/>
                {[20, 60, 100, 140, 180, 220, 260, 280].map((x, i) => (
                  <circle key={i} cx={x} cy={[140,110,120,90,70,80,50,60][i]} r="3" fill="white" stroke="oklch(0.55 0.22 265)" strokeWidth="2"/>
                ))}
              </svg>
              <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-foreground text-background text-xs rounded-md px-2 py-1 shadow-elevate text-center">
                <div className="font-semibold">Current Total</div>
                <div>{d.stats.applicationsReceived} Applications</div>
              </div>
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
              {["May 24","May 25","May 26","May 27","May 28","May 29","May 30"].map((d)=><span key={d}>{d}</span>)}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border shadow-soft">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Recent Activities</h3>
              <a href="#" className="text-xs font-semibold text-primary">View all</a>
            </div>
            <div className="space-y-3">
              {d.activities.map((a, i) => {
                const ActIcon = iconMap[a.icon] || FileText;
                return (
                  <div key={i} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
                    <div className={`h-9 w-9 rounded-xl grid place-items-center shrink-0 ${a.tone}`}><ActIcon className="h-4 w-4"/></div>
                    <div className="min-w-0 text-xs">
                      <div className="text-muted-foreground">{a.title} <span className="font-semibold text-foreground">{a.strong}</span></div>
                      <div className="text-muted-foreground">{a.meta}</div>
                    </div>
                    <div className="text-[10px] text-muted-foreground shrink-0">{a.time}</div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row: Top jobs, ATS, Interviews */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <Card className="rounded-2xl border-border shadow-soft">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Top Job Openings</h3>
              <a href="#" className="text-xs font-semibold text-primary">View all</a>
            </div>
            <ul className="space-y-3">
              {d.topJobs.map((j) => {
                const JobIcon = iconMap[j.icon] || Code;
                return (
                  <li key={j.title} className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-xl grid place-items-center shrink-0 ${j.tone}`}><JobIcon className="h-5 w-5"/></div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold truncate">{j.title}</div>
                      <div className="text-[11px] text-muted-foreground truncate">{j.dept}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold">{j.apps}</div>
                      <div className="text-[10px] text-muted-foreground">Applications</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border shadow-soft">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">ATS Score Distribution</h3>
              <Button variant="outline" size="sm" className="h-8 rounded-lg text-xs gap-1">This Month <ChevronDown className="h-3 w-3"/></Button>
            </div>
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
              <div className="relative h-32 w-32">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  {(() => {
                    let currentOffset = 0;
                    const circumference = 94.25;
                    return d.ats.map((a) => {
                      const match = a.value.match(/\((\d+)%\)/);
                      const pct = match ? parseInt(match[1]) : 0;
                      if (pct === 0) return null;
                      
                      const dashValue = (pct / 100) * circumference;
                      const circle = (
                        <circle 
                          key={a.label}
                          cx="18" 
                          cy="18" 
                          r="15" 
                          fill="none" 
                          stroke="currentColor" 
                          strokeWidth="4" 
                          strokeDasharray={`${dashValue} 100`} 
                          strokeDashoffset={-currentOffset}
                          className={a.color.replace('bg-', 'text-')}
                        />
                      );
                      currentOffset += dashValue;
                      return circle;
                    });
                  })()}
                </svg>
                <div className="absolute inset-0 grid place-items-center text-center">
                  <div>
                    <div className="text-xl font-black">{d.stats.totalCandidates}</div>
                    <div className="text-[10px] text-muted-foreground">Total</div>
                  </div>
                </div>
              </div>
              <ul className="space-y-1.5 text-xs">
                {d.ats.map((a) => (
                  <li key={a.label} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${a.color}`}/>
                    <span className="text-muted-foreground truncate">{a.label}</span>
                    <span className="font-semibold shrink-0">{a.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border shadow-soft">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Upcoming Interviews</h3>
              <Link to="/admin/calendar" className="text-xs font-semibold text-primary">View calendar</Link>
            </div>
            <ul className="space-y-3">
              {d.interviews.map((iv) => (
                <li key={iv.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{iv.name}</div>
                    <div className="text-[11px] text-muted-foreground truncate">{iv.role}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[11px] text-muted-foreground">{iv.date.replace(", 2025", "")} · {iv.time}</div>
                    <Badge variant="outline" className={`rounded-full text-[10px] mt-1 ${iv.tone} border-transparent`}>{iv.type}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Bottom banners */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="rounded-2xl border-border shadow-soft bg-gradient-to-r from-primary/5 to-purple-accent/10">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0"><Sparkles className="h-6 w-6"/></div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold">AI Recommendation</div>
              <div className="text-xs text-muted-foreground">Automatically scan new uploads and shortlist profiles.</div>
            </div>
            <Link to="/admin/resume-screening"><Button variant="outline" className="rounded-xl">View Candidates</Button></Link>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border shadow-soft bg-gradient-to-r from-info/5 to-info/10">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-info/10 text-info grid place-items-center shrink-0"><Hourglass className="h-6 w-6"/></div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold">Assessment Reminder</div>
              <div className="text-xs text-muted-foreground">Pending assessment campaigns are scheduled automatically.</div>
            </div>
            <Link to="/admin/assessments"><Button variant="outline" className="rounded-xl">Send Reminder</Button></Link>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
