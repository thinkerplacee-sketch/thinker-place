import { createFileRoute, Link } from "@tanstack/react-router";
import * as React from "react";
import { authService } from "@/services/authService";
import { candidateProfileService } from "@/services/candidateProfileService";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { StatCard, ProgressTimeline, SectionCard, StatusBadge } from "@/components/candidate/ui";
import { useApplications } from "@/hooks/useApplications";
import { useNotifications } from "@/hooks/useNotifications";
import {
  FileText,
  ClipboardCheck,
  Video,
  Award,
  ArrowRight,
  ChevronRight,
  Sparkles,
  Briefcase,
  Upload,
  User,
  Folder,
  CalendarClock,
  Bell,
  CheckCircle2,
  Clock,
  AlertCircle,
  CircleDot,
  Search,
} from "lucide-react";

const getNotifIconAndTone = (type?: string) => {
  switch (type) {
    case "interview":
      return { icon: Video, tone: "bg-success/10 text-success" };
    case "assessment":
      return { icon: ClipboardCheck, tone: "bg-warning/15 text-warning" };
    case "application":
      return { icon: FileText, tone: "bg-info/10 text-info" };
    case "offer":
      return { icon: Award, tone: "bg-success/15 text-success" };
    default:
      return { icon: Bell, tone: "bg-primary/10 text-primary" };
  }
};

export const Route = createFileRoute("/candidate/")({
  component: CandidateHome,
});

// We will use real applications instead of hardcoded dummy data.

const notifs = [
  {
    icon: Video,
    tone: "bg-success/10 text-success",
    title: "Interview scheduled with",
    strong: "THINKER PLACE · Product Manager",
    time: "10:30 AM",
  },
  {
    icon: ClipboardCheck,
    tone: "bg-warning/15 text-warning",
    title: "Assessment assigned for",
    strong: "UI/UX Designer",
    time: "Yesterday",
  },
  {
    icon: FileText,
    tone: "bg-info/10 text-info",
    title: "Your application is under",
    strong: "AI Screening",
    time: "May 12",
  },
  {
    icon: Bell,
    tone: "bg-destructive/10 text-destructive",
    title: "Don't forget! Your assessment",
    strong: "is due tomorrow",
    time: "May 11",
  },
];

const quickActions = [
  { icon: Search, label: "Browse Jobs", to: "/candidate/jobs", tone: "bg-primary/10 text-primary" },
  {
    icon: User,
    label: "Update Profile",
    to: "/candidate/profile",
    tone: "bg-purple-accent/10 text-purple-accent",
  },
  { icon: Upload, label: "Upload Resume", to: "/candidate/profile", tone: "bg-info/10 text-info" },
  {
    icon: ClipboardCheck,
    label: "Assessment Center",
    to: "/candidate/assessments",
    tone: "bg-warning/15 text-warning",
  },
  {
    icon: Folder,
    label: "View Documents",
    to: "/candidate/documents",
    tone: "bg-success/10 text-success",
  },
  {
    icon: Bell,
    label: "Contact HR",
    to: "/candidate/help",
    tone: "bg-destructive/10 text-destructive",
  },
];

function CandidateHome() {
  const [currentUser, setCurrentUser] = React.useState<any>(null);
  const [fullProfile, setFullProfile] = React.useState<any>(null);
  const { applications: realApps, isLoading: appsLoading } = useApplications();
  const { notifications: realNotifs = [] } = useNotifications();

  React.useEffect(() => {
    authService.getCurrentSessionProfile().then((profile) => {
      if (profile) {
        setCurrentUser(profile);
        candidateProfileService
          .getProfile(profile.id)
          .then((full) => {
            if (full) setFullProfile(full);
          })
          .catch((err) => console.error("Error loading full profile:", err));
      }
    });
  }, []);

  // Calculate dynamic profile completion statistics based on actual user info
  const profileCompletionDetails = React.useMemo(() => {
    const profileToUse = fullProfile || currentUser;
    if (!profileToUse) {
      return {
        score: 0,
        items: [
          { label: "Personal Info", done: false },
          { label: "Education", done: false },
          { label: "Experience", done: false },
          { label: "Skills", done: false },
          { label: "Resume Upload", done: false },
          { label: "LinkedIn (Optional)", done: false },
        ],
      };
    }

    const hasPersonalInfo = !!(profileToUse.phone && profileToUse.location);
    const hasEducation = !!(
      profileToUse.education_history && profileToUse.education_history.length > 0
    );
    const hasExperience = !!(
      profileToUse.experience_history && profileToUse.experience_history.length > 0
    );
    const hasSkills = !!(profileToUse.skills_list && profileToUse.skills_list.length > 0);
    const hasResume = realApps ? realApps.some((app: any) => !!app.resume_url) : false;
    const hasLinkedIn = !!(profileToUse.linkedin || profileToUse.linkedin_url);

    // 5 core elements, each worth 20%
    let score = 0;
    if (hasPersonalInfo) score += 20;
    if (hasEducation) score += 20;
    if (hasExperience) score += 20;
    if (hasSkills) score += 20;
    if (hasResume) score += 20;

    return {
      score,
      items: [
        { label: "Personal Info", done: hasPersonalInfo },
        { label: "Education", done: hasEducation },
        { label: "Experience", done: hasExperience },
        { label: "Skills", done: hasSkills },
        { label: "Resume Upload", done: hasResume },
        { label: "LinkedIn (Optional)", done: hasLinkedIn },
      ],
    };
  }, [currentUser, fullProfile, realApps]);

  const name = currentUser?.name?.split(" ")[0] || "Candidate";
  const isTrusted = !!currentUser?.phone;

  // Real-time tracking logic
  const activeApp = realApps && realApps.length > 0 ? realApps[0] : null;
  const stages = ["Applied", "Screening", "Assessment", "Interview", "Offer", "Hired"];
  let currentStageIndex = 0;
  if (activeApp && activeApp.status !== "Rejected") {
    currentStageIndex = stages.indexOf(activeApp.status);
    if (currentStageIndex === -1) currentStageIndex = 0;
  } else if (activeApp && activeApp.status === "Rejected") {
    currentStageIndex = -1; // Special case for rejected
  }

  const getStageMessage = (status: string | undefined) => {
    switch (status) {
      case "Applied":
        return "Your application has been received and is under review.";
      case "Screening":
        return "You are currently in the screening phase. HR is reviewing your profile.";
      case "Assessment":
        return "You have an assessment pending. Please check your assessments tab.";
      case "Interview":
        return "Your interview is scheduled. Prepare well!";
      case "Offer":
        return "Congratulations! You have received an offer. Please review and sign.";
      case "Hired":
        return "Welcome aboard! You are officially hired.";
      case "Rejected":
        return "Unfortunately, we have decided to move forward with other candidates.";
      default:
        return "Track your recruitment journey. Apply for a job to get started!";
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
              Good morning, {name}! <span className="text-3xl">👋</span>
            </h1>
            {isTrusted && (
              <Badge className="bg-success/15 text-success hover:bg-success/20 border-transparent shadow-none gap-1 py-1 px-2.5 rounded-full whitespace-nowrap">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Trusted Profile
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Track your recruitment journey with real-time updates.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={FileText}
          label="Total Applications"
          value={realApps.length.toString()}
          tone="info"
          extra={<span className="text-muted-foreground">Active Tracking</span>}
        />
        <StatCard
          icon={ClipboardCheck}
          label="Assessments"
          value={realApps.filter((a) => a.status === "Assessment").length.toString()}
          tone="warning"
          extra={<span className="text-muted-foreground">Pending</span>}
        />
        <StatCard
          icon={Video}
          label="Interviews"
          value={realApps.filter((a) => a.status === "Interview").length.toString()}
          tone="purple"
          extra={<span className="text-muted-foreground">Scheduled</span>}
        />
        <StatCard
          icon={Award}
          label="Offers"
          value={realApps.filter((a) => a.status === "Offer").length.toString()}
          tone="success"
          extra={<span className="text-muted-foreground">Received</span>}
        />
      </div>

      {/* Recruitment progress timeline */}
      <SectionCard title="Recruitment Progress">
        <div className="pt-2 pb-2">
          {activeApp?.status === "Rejected" ? (
            <div className="py-6 text-center text-destructive font-semibold">
              Application Rejected
            </div>
          ) : (
            <ProgressTimeline stages={stages} current={currentStageIndex} />
          )}
        </div>
        <div className="mt-4 rounded-xl bg-primary/5 border border-primary/10 p-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4">
          <CircleDot
            className={`h-5 w-5 ${activeApp?.status === "Rejected" ? "text-destructive" : "text-primary"}`}
          />
          <div className="min-w-0">
            <div className="font-semibold text-sm">
              {activeApp ? `You are in ${activeApp.status} stage` : "No active applications"}
            </div>
            <div className="text-xs text-muted-foreground">
              {getStageMessage(activeApp?.status)}
            </div>
          </div>
          <Link to="/candidate/tracker">
            <Button className="rounded-xl shrink-0">View Details</Button>
          </Link>
        </div>
      </SectionCard>

      {/* Middle row: Profile completion + notifs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Profile Completion" className="lg:col-span-1">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
            <div className="relative h-28 w-28 shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="oklch(0.92 0.008 260)"
                  strokeWidth="3"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="oklch(0.55 0.22 265)"
                  strokeWidth="3"
                  strokeDasharray={`${profileCompletionDetails.score} 100`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 grid place-items-center">
                <div className="text-center">
                  <div className="text-2xl font-black">{profileCompletionDetails.score}%</div>
                  <div className="text-[10px] text-muted-foreground">Complete</div>
                </div>
              </div>
            </div>
            <ul className="space-y-1.5 text-xs">
              {profileCompletionDetails.items.map(({ label, done }) => (
                <li key={label} className="flex items-center gap-2">
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  ) : (
                    <div className="h-4 w-4 rounded-full border-2 border-border" />
                  )}
                  <span className={done ? "" : "text-muted-foreground"}>{label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground mb-2">
              Improve your profile to get better opportunities.
            </p>
            <Link
              to="/candidate/profile"
              className="text-xs font-semibold text-primary inline-flex items-center gap-1 hover:gap-2 transition-all"
            >
              Complete Now <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </SectionCard>

        <SectionCard title="Upcoming Interview" className="lg:col-span-1">
          {activeApp?.status === "Interview" ? (
            <div className="rounded-xl bg-gradient-to-br from-primary/5 to-purple-accent/10 p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-14 w-14 place-items-center rounded-xl bg-primary text-primary-foreground text-center">
                  <div>
                    <div className="text-[10px] font-bold uppercase leading-none">TBD</div>
                    <div className="text-lg font-black leading-tight">--</div>
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="font-semibold truncate">
                    {(activeApp as any).job_title || activeApp.jobs?.title || "Position"}
                  </div>
                  <div className="text-xs text-primary font-medium">HR Interview</div>
                  <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    <Clock className="h-3 w-3" /> Schedule Pending
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-border flex gap-2">
                <Button variant="outline" className="rounded-xl flex-1" size="sm">
                  View Details
                </Button>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground text-sm flex flex-col items-center">
              <Video className="h-8 w-8 mb-2 opacity-20" />
              No upcoming interviews scheduled
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Latest Notifications"
          className="lg:col-span-1"
          action={
            <Link to="/candidate/notifications" className="text-xs font-semibold text-primary">
              View all
            </Link>
          }
        >
          <ul className="space-y-3">
            {realNotifs.length > 0 ? (
              realNotifs.slice(0, 4).map((n: any, i) => {
                const config = getNotifIconAndTone(n.type);
                return (
                  <li
                    key={i}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3"
                  >
                    <div
                      className={`h-9 w-9 rounded-xl grid place-items-center shrink-0 ${config.tone}`}
                    >
                      <config.icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 text-xs">
                      <div className="font-semibold truncate">{n.title}</div>
                      <div className="text-[11px] text-muted-foreground truncate">{n.message}</div>
                    </div>
                    <div className="text-[10px] text-muted-foreground flex items-center gap-1 shrink-0">
                      {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                      {n.created_at
                        ? new Date(n.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Just now"}
                    </div>
                  </li>
                );
              })
            ) : (
              <div className="py-8 text-center text-muted-foreground text-xs flex flex-col items-center">
                <Bell className="h-8 w-8 mb-2 opacity-20" />
                No new notifications
              </div>
            )}
          </ul>
        </SectionCard>
      </div>

      {/* AI Insights + Applications table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard
          title="AI Resume Insights"
          action={
            <Link to="/candidate/ai-insights" className="text-xs font-semibold text-primary">
              View full report
            </Link>
          }
        >
          <div className="flex items-center gap-4">
            <div className="relative h-24 w-24 shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="oklch(0.92 0.008 260)"
                  strokeWidth="3"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="oklch(0.65 0.16 155)"
                  strokeWidth="3"
                  strokeDasharray="82 100"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <div className="text-xl font-black text-success">82%</div>
                  <div className="text-[10px] text-muted-foreground">ATS Score</div>
                </div>
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold mb-1.5">Top Skills Detected</div>
              <div className="flex flex-wrap gap-1.5">
                {["Product Strategy", "Agile", "SQL", "Data Analysis", "JIRA", "+4 more"].map(
                  (s) => (
                    <Badge
                      key={s}
                      variant="outline"
                      className="rounded-full bg-muted/50 text-[10px]"
                    >
                      {s}
                    </Badge>
                  ),
                )}
              </div>
            </div>
          </div>
          <div className="mt-3 rounded-lg bg-success/5 border border-success/10 p-2.5 text-[11px]">
            <span className="font-semibold text-success">✨ Great resume!</span>{" "}
            <span className="text-muted-foreground">
              Add keywords from the job description to improve more.
            </span>
          </div>
        </SectionCard>

        <SectionCard title="Quick Actions" className="lg:col-span-2">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {quickActions.map((a) => (
              <Link key={a.label} to={a.to} className="group">
                <Card className="rounded-xl border-border shadow-soft hover:shadow-elevate hover:-translate-y-0.5 transition-all">
                  <CardContent className="p-3.5 flex items-center gap-3">
                    <div
                      className={`h-10 w-10 rounded-xl grid place-items-center shrink-0 ${a.tone}`}
                    >
                      <a.icon className="h-5 w-5" />
                    </div>
                    <div className="text-sm font-semibold truncate flex-1">{a.label}</div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Applications table */}
      <SectionCard
        title="My Applications"
        action={
          <Link to="/candidate/applications" className="text-xs font-semibold text-primary">
            View all
          </Link>
        }
      >
        <div className="overflow-auto max-h-[400px] -mx-5 px-5 scrollbar-thin">
          <table className="w-full text-sm min-w-[720px]">
            <thead className="sticky top-0 bg-card z-10 border-b border-border shadow-[0_1px_0_0_hsl(var(--border))]">
              <tr className="text-xs text-muted-foreground font-semibold text-left">
                <th className="py-3 font-semibold">Job Role</th>
                <th className="py-3 font-semibold">Applied On</th>
                <th className="py-3 font-semibold">Current Stage</th>
                <th className="py-3 font-semibold">Status</th>
                <th className="py-3 font-semibold">ATS Score</th>
                <th className="py-3"></th>
              </tr>
            </thead>
            <tbody>
              {realApps.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-foreground text-xs">
                    No applications found.
                  </td>
                </tr>
              )}
              {realApps.map((a, i) => (
                <tr
                  key={a.id}
                  className="border-t border-border hover:bg-muted/40 transition cursor-pointer"
                >
                  <td className="py-3.5">
                    <div className="font-semibold">{a.jobs?.title || "Role"}</div>
                    <div className="text-xs text-muted-foreground">
                      {a.jobs?.department || "Department"}
                    </div>
                  </td>
                  <td className="py-3.5 text-muted-foreground">
                    {new Date(a.created_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="py-3.5">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-primary" />
                      {a.status}
                    </div>
                  </td>
                  <td className="py-3.5">
                    <StatusBadge status={a.status} />
                  </td>
                  <td
                    className={`py-3.5 font-bold ${a.ats_score > 70 ? "text-success" : "text-warning"}`}
                  >
                    {a.ats_score}%
                  </td>
                  <td className="py-3.5 text-right">
                    <ChevronRight className="h-4 w-4 text-muted-foreground inline-block" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
