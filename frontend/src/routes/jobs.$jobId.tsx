import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import * as React from "react";
import { useJobs } from "@/hooks/useJobs";
import { useApplications } from "@/hooks/useApplications";
import { authService } from "@/services/authService";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MapPin,
  Briefcase,
  Bookmark,
  Share2,
  Building2,
  CheckCircle2,
  ArrowLeft,
  ShieldAlert,
  GraduationCap,
  Award,
  CheckSquare,
  Sparkles,
  ArrowRight,
  Layers,
  Clock,
  Target,
  Compass,
  Check,
  Copy,
  Linkedin,
  MessageSquare,
  Mail,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/jobs/$jobId")({
  component: PublicJobDetails,
});

function PublicJobDetails() {
  const { jobId } = Route.useParams();
  const { jobs, isLoading } = useJobs();
  const [currentUser, setCurrentUser] = React.useState<any>(null);

  // Bookmark Save State
  const [isSaved, setIsSaved] = React.useState(false);

  React.useEffect(() => {
    authService.getCurrentSessionProfile().then((profile) => {
      if (profile && profile.role === "candidate") {
        setCurrentUser(profile);
      }
    });

    try {
      const saved = JSON.parse(localStorage.getItem("thinker_place_saved_jobs") || "[]");
      if (saved.includes(jobId)) {
        setIsSaved(true);
      }
    } catch (_) {}
  }, [jobId]);

  const toggleSaveJob = () => {
    try {
      const saved: string[] = JSON.parse(localStorage.getItem("thinker_place_saved_jobs") || "[]");
      let updated: string[];
      if (saved.includes(jobId)) {
        updated = saved.filter((id) => id !== jobId);
        setIsSaved(false);
        toast.info("Position removed from your saved bookmarks.");
      } else {
        updated = [...saved, jobId];
        setIsSaved(true);
        toast.success("Position saved to your bookmarks!");
      }
      localStorage.setItem("thinker_place_saved_jobs", JSON.stringify(updated));
    } catch (_) {}
  };

  const { applications = [] } = useApplications(
    currentUser ? { candidateId: currentUser.id } : undefined,
  );
  const job = jobs.find((j) => j.id === jobId);
  const router = useRouter();

  const handleApply = () => {
    if (!job) return;
    router.navigate({ to: "/jobs/apply/$jobId", params: { jobId: job.id || "" } });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col justify-center items-center space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-primary mx-auto" />
        <p className="text-sm font-medium text-muted-foreground animate-pulse">
          Loading Position Details...
        </p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4">
        <div className="py-12 text-center space-y-4 max-w-xl mx-auto">
          <div className="h-16 w-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mx-auto">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <h3 className="font-bold text-xl">Job Posting Not Found</h3>
          <p className="text-sm text-muted-foreground">
            The requested position may have been archived or filled. Browse our active openings to
            find your next role.
          </p>
          <Link to="/">
            <Button variant="outline" className="rounded-xl mt-2 px-6 h-11">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to All Job Openings
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const alreadyApplied = currentUser ? applications.some((app) => app.job_id === job.id) : false;

  // Split description into Role Overview and Responsibilities if formatted
  const descParts = job.description.split(
    /Key Responsibilities include|Key Responsibilities:|Responsibilities include:/i,
  );
  const roleOverview = descParts[0] ? descParts[0].trim() : job.description;
  const responsibilitiesRaw = descParts[1] ? descParts[1].trim() : "";

  const responsibilitiesList: string[] = [];
  if (responsibilitiesRaw) {
    const rawItems = responsibilitiesRaw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    for (const item of rawItems) {
      if (
        responsibilitiesList.length > 0 &&
        (item.toLowerCase().startsWith("and ") || item.toLowerCase().startsWith("& "))
      ) {
        responsibilitiesList[responsibilitiesList.length - 1] += `, ${item}`;
      } else {
        responsibilitiesList.push(item);
      }
    }
  }

  // Extract skills list
  const skillsList = job.requirements
    ? job.requirements
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="min-h-screen bg-background flex flex-col selection:bg-primary/20 selection:text-primary">
      {/* Top Header Navigation */}
      <div className="fixed top-4 left-0 right-0 z-50 px-4 md:px-8 w-full mx-auto max-w-[1440px] transition-all duration-300">
        <header className="rounded-[2rem] border border-border/60 bg-background/90 backdrop-blur-xl shadow-lg shadow-black/5">
          <div className="px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
            <Link to="/" className="flex items-center gap-3.5 group">
              <img
                src="/logo.png"
                alt="THINKER PLACE Logo"
                className="h-12 w-auto object-contain"
              />
            </Link>

            <div className="flex items-center gap-3">
              <Link to="/jobs">
                <Button variant="ghost" className="rounded-xl hidden sm:inline-flex font-semibold">
                  All Openings
                </Button>
              </Link>
              <Link to="/candidate">
                <Button className="rounded-xl px-5 font-bold shadow-soft">
                  {currentUser ? "Dashboard" : "Candidate Portal"}
                </Button>
              </Link>
            </div>
          </div>
        </header>
      </div>

      {/* Main Container */}
      <main className="flex-1 mx-auto w-full max-w-[1440px] px-6 lg:px-12 pb-8 pt-32 space-y-8">
        {/* Back Link */}
        <Link
          to="/"
          className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" /> Back to
          Job Openings
        </Link>

        {/* Hero Banner Card - Clean Header */}
        <Card className="rounded-[2rem] border-border shadow-elevate bg-card overflow-hidden">
          <div className="p-6 md:p-10 bg-gradient-to-r from-primary/10 via-purple-accent/10 to-info/10 border-b border-border/60">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start gap-5 min-w-0">
                <div className="h-20 w-20 rounded-2xl bg-primary text-primary-foreground shadow-soft grid place-items-center shrink-0">
                  <Building2 className="h-10 w-10" />
                </div>
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className="rounded-full px-3 py-1 text-xs font-black bg-primary text-primary-foreground uppercase tracking-wider">
                      {job.department}
                    </Badge>
                    <Badge className="rounded-full px-3 py-1 text-xs font-extrabold text-info bg-info/15 border-info/30 uppercase tracking-wider">
                      {job.type}
                    </Badge>
                    <Badge className="rounded-full px-3 py-1 text-xs font-extrabold text-success bg-success/15 border-success/30 uppercase tracking-wider">
                      Active Opening
                    </Badge>
                  </div>

                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-foreground leading-tight">
                    {job.title}
                  </h1>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground font-semibold pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-primary shrink-0" /> {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="h-4 w-4 text-primary shrink-0" /> {job.experience_level}
                    </span>
                    {job.salary_range && (
                      <span className="inline-flex items-center gap-1.5 font-bold text-success">
                        <Award className="h-4 w-4 shrink-0" /> {job.salary_range}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons: Save & Share */}
              <div className="flex items-center gap-3 shrink-0 pt-2 lg:pt-0">
                {/* Save (Bookmark) Button */}
                <Button
                  variant={isSaved ? "default" : "outline"}
                  size="icon"
                  onClick={toggleSaveJob}
                  className={`rounded-2xl h-12 w-12 transition-all ${
                    isSaved
                      ? "bg-primary text-primary-foreground shadow-soft"
                      : "hover:border-primary/50"
                  }`}
                  title={isSaved ? "Remove Bookmark" : "Save Job"}
                >
                  <Bookmark className={`h-5 w-5 ${isSaved ? "fill-current" : ""}`} />
                </Button>

                {/* Share Dropdown Button */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="rounded-2xl h-12 w-12 hover:border-primary/50"
                      title="Share Position"
                    >
                      <Share2 className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="rounded-2xl p-2 min-w-[200px] shadow-elevate border-border bg-card z-40"
                  >
                    <DropdownMenuItem
                      onClick={() => {
                        navigator.clipboard.writeText(window.location.href);
                        toast.success("Job link copied to clipboard!");
                      }}
                      className="rounded-xl cursor-pointer py-2.5 font-medium flex items-center gap-2.5"
                    >
                      <Copy className="h-4 w-4 text-primary" /> Copy Link
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        const url = encodeURIComponent(window.location.href);
                        window.open(
                          `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
                          "_blank",
                        );
                      }}
                      className="rounded-xl cursor-pointer py-2.5 font-medium flex items-center gap-2.5"
                    >
                      <Linkedin className="h-4 w-4 text-[#0077B5]" /> Share on LinkedIn
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        const text = encodeURIComponent(
                          `Check out this job opening at THINKER PLACE: ${job.title}`,
                        );
                        const url = encodeURIComponent(window.location.href);
                        window.open(
                          `https://api.whatsapp.com/send?text=${text}%20${url}`,
                          "_blank",
                        );
                      }}
                      className="rounded-xl cursor-pointer py-2.5 font-medium flex items-center gap-2.5"
                    >
                      <MessageSquare className="h-4 w-4 text-[#25D366]" /> Share on WhatsApp
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        const subject = encodeURIComponent(
                          `Job Opportunity: ${job.title} at THINKER PLACE`,
                        );
                        const body = encodeURIComponent(
                          `Hi,\n\nI thought you might be interested in this job opening at THINKER PLACE:\n${job.title} - ${job.department}\n\nView details here: ${window.location.href}`,
                        );
                        window.open(`mailto:?subject=${subject}&body=${body}`);
                      }}
                      className="rounded-xl cursor-pointer py-2.5 font-medium flex items-center gap-2.5"
                    >
                      <Mail className="h-4 w-4 text-info" /> Share via Email
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  onClick={handleApply}
                  disabled={alreadyApplied}
                  className="rounded-2xl px-8 h-12 text-base font-extrabold shadow-soft gap-2"
                >
                  {alreadyApplied ? (
                    <>
                      <Check className="h-5 w-5" /> Application Submitted
                    </>
                  ) : (
                    <>
                      Apply Now <ArrowRight className="h-5 w-5" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* 4 Quick Spec Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <Card className="rounded-2xl border-border p-5 shadow-soft hover:shadow-elevate transition-all bg-card">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0">
                <Layers className="h-5 w-5" />
              </div>
              <span className="text-xs font-black text-muted-foreground uppercase tracking-wider">
                Department
              </span>
            </div>
            <div className="font-extrabold text-base text-foreground truncate">
              {job.department}
            </div>
          </Card>

          <Card className="rounded-2xl border-border p-5 shadow-soft hover:shadow-elevate transition-all bg-card">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-xl bg-info/10 text-info grid place-items-center shrink-0">
                <Briefcase className="h-5 w-5" />
              </div>
              <span className="text-xs font-black text-muted-foreground uppercase tracking-wider">
                Experience
              </span>
            </div>
            <div className="font-extrabold text-sm text-foreground leading-snug">
              {job.experience_level}
            </div>
          </Card>

          <Card className="rounded-2xl border-border p-5 shadow-soft hover:shadow-elevate transition-all bg-card">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-xl bg-purple-accent/10 text-purple-accent grid place-items-center shrink-0">
                <MapPin className="h-5 w-5" />
              </div>
              <span className="text-xs font-black text-muted-foreground uppercase tracking-wider">
                Location
              </span>
            </div>
            <div className="font-extrabold text-base text-foreground truncate">{job.location}</div>
          </Card>

          <Card className="rounded-2xl border-border p-5 shadow-soft hover:shadow-elevate transition-all bg-card">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-xl bg-success/10 text-success grid place-items-center shrink-0">
                <Clock className="h-5 w-5" />
              </div>
              <span className="text-xs font-black text-muted-foreground uppercase tracking-wider">
                Employment Type
              </span>
            </div>
            <div className="font-extrabold text-base text-foreground truncate">{job.type}</div>
          </Card>
        </div>

        {/* Detailed Sections Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Position Overview & About the Role */}
            <Card className="rounded-[2rem] border-border p-8 shadow-soft bg-card space-y-4">
              <div className="flex items-center gap-3 text-primary font-black text-xl">
                <div className="h-10 w-10 rounded-xl bg-primary/10 grid place-items-center shrink-0">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <h2>Position Overview & About the Role</h2>
              </div>
              <p className="text-base text-muted-foreground leading-relaxed font-normal pt-1">
                {roleOverview}
              </p>
            </Card>

            {/* Key Responsibilities & Duties - KEPT IN ONE SINGLE CELL CONTAINER */}
            {responsibilitiesList.length > 0 && (
              <Card className="rounded-[2rem] border-border p-8 shadow-soft bg-card space-y-5">
                <div className="flex items-center gap-3 text-primary font-black text-xl">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 grid place-items-center shrink-0">
                    <CheckSquare className="h-5 w-5 text-primary" />
                  </div>
                  <h2>Key Responsibilities & Duties</h2>
                </div>

                {/* Single Cell Container Bulleted List */}
                <div className="p-6 rounded-2xl bg-muted/30 border border-border/70 space-y-4">
                  <ul className="space-y-3.5">
                    {responsibilitiesList.map((resp, i) => {
                      const formattedResp = resp.charAt(0).toUpperCase() + resp.slice(1);
                      return (
                        <li
                          key={i}
                          className="flex items-start gap-3.5 text-sm font-medium text-foreground leading-relaxed"
                        >
                          <CheckCircle2 className="h-4 w-4 text-success mt-1 shrink-0" />
                          <span>{formattedResp}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </Card>
            )}

            {/* Eligibility & Education Requirements */}
            <Card className="rounded-[2rem] border-border p-8 shadow-soft bg-card space-y-5">
              <div className="flex items-center gap-3 text-primary font-black text-xl">
                <div className="h-10 w-10 rounded-xl bg-primary/10 grid place-items-center shrink-0">
                  <GraduationCap className="h-5 w-5 text-primary" />
                </div>
                <h2>Eligibility & Academic Requirements</h2>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-primary/5 border border-primary/15 space-y-2">
                  <div className="font-extrabold text-base text-foreground flex items-center gap-2">
                    <GraduationCap className="h-4.5 w-4.5 text-primary" /> Education Qualifications
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                    Bachelor's / Master's degree (Marketing, Business, Design, Engineering, Finance,
                    CA, or related domain as applicable for{" "}
                    <span className="font-bold text-foreground">{job.title}</span>).
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-info/5 border border-info/15 space-y-2">
                  <div className="font-extrabold text-base text-foreground flex items-center gap-2">
                    <Target className="h-4.5 w-4.5 text-info" /> Experience Eligibility
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                    Minimum required experience:{" "}
                    <span className="font-bold text-foreground">{job.experience_level}</span> of
                    proven domain expertise in {job.department}.
                  </p>
                </div>
              </div>
            </Card>

            {/* Required Skills & Key Competencies */}
            <Card className="rounded-[2rem] border-border p-8 shadow-soft bg-card space-y-5">
              <div className="flex items-center gap-3 text-primary font-black text-xl">
                <div className="h-10 w-10 rounded-xl bg-primary/10 grid place-items-center shrink-0">
                  <Award className="h-5 w-5 text-primary" />
                </div>
                <h2>Required Skills & Technical Competencies</h2>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {skillsList.map((skill) => {
                  const formattedSkill = skill.charAt(0).toUpperCase() + skill.slice(1);
                  return (
                    <Badge
                      key={skill}
                      variant="secondary"
                      className="rounded-xl px-4 py-2 text-xs font-extrabold bg-muted/80 hover:bg-primary/10 hover:text-primary transition-all cursor-default border border-border"
                    >
                      {formattedSkill}
                    </Badge>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* About Company */}
            <Card className="rounded-[2rem] border-border p-7 shadow-soft bg-card space-y-4">
              <div className="flex items-center gap-3 text-foreground font-black text-lg">
                <img
                  src="/logo.png"
                  alt="THINKER PLACE Logo"
                  className="h-10 w-auto object-contain"
                />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                THINKER PLACE is an innovative EdTech & DIY Kits brand for children, bringing
                hands-on STEM learning (Science, Technology, Engineering, Applied Mathematics) to
                life through interactive toys and educational products.
              </p>
              <div className="pt-3 border-t border-border flex items-center justify-between text-xs font-bold text-primary">
                <span>Location: Andheri E, Mumbai</span>
              </div>
            </Card>

            {/* Apply Action Card */}
            <Card className="rounded-[2rem] border-border p-8 shadow-elevate bg-gradient-to-br from-primary/10 via-purple-accent/5 to-info/10 text-center space-y-5 border-2 border-primary/20">
              <div className="h-14 w-14 bg-primary text-primary-foreground rounded-2xl grid place-items-center mx-auto shadow-soft">
                <Compass className="h-7 w-7" />
              </div>
              <div className="space-y-2">
                <h3 className="font-black text-xl text-foreground">Ready to Join Our Team?</h3>
                <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                  Take the next step in your career with THINKER PLACE. Complete your application in
                  just a few simple steps.
                </p>
              </div>
              <Button
                onClick={handleApply}
                disabled={alreadyApplied}
                className="w-full rounded-2xl h-12 text-base font-extrabold shadow-soft gap-2"
              >
                {alreadyApplied ? "Already Applied" : "Start Application"}{" "}
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 py-12 mt-16">
        <div className="mx-auto w-full max-w-[1440px] px-6 lg:px-12 text-center text-sm text-slate-400 font-medium">
          © 2026 THINKER PLACE. All rights reserved. Careers & Talent Portal.
        </div>
      </footer>
    </div>
  );
}
