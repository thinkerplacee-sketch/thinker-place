import { createFileRoute, Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { supabase } from "@/lib/supabaseClient";
import { authService } from "@/services/authService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard, Briefcase, Users, FileText, ClipboardCheck, Video, Calendar,
  FileCheck, BarChart3, TrendingUp, Bell, Mail, Settings, LogOut, ChevronRight,
  Search, Plus, Download, Menu, X, Sparkles, ChevronDown, MoreHorizontal,
  Hourglass, Edit3, CalendarClock, Send, UserCheck, UserX, Code, ShoppingBag,
  Palette, Cloud, ArrowRight, ShieldAlert, Lock, User, CheckCircle2, ArrowLeft, AlertCircle
} from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: AdminDashboard,
  head: () => ({
    meta: [
      { title: "HR Admin Dashboard — THINKER PLACE" },
      { name: "description", content: "Manage jobs, candidates, pipelines, assessments and interviews from one place." },
    ],
  }),
});

const sidebar = [
  { section: null, items: [{ label: "Dashboard", icon: LayoutDashboard, to: "/admin" }] },
  { section: "JOBS & CANDIDATES", items: [
    { label: "Job Management", icon: Briefcase, to: "/admin/jobs" },
    { label: "Candidates", icon: Users, to: "/admin/candidates" },
    { label: "AI Resume Screening", icon: Sparkles, to: "/admin/resume-screening" },
    { label: "Assessments", icon: ClipboardCheck, to: "/admin/assessments" },
    { label: "Interviews", icon: Video, to: "/admin/interviews" },
    { label: "Calendar", icon: Calendar, to: "/admin/calendar" },
    { label: "Offers", icon: FileCheck, to: "/admin/offers" },
  ]},
  { section: "ANALYTICS", items: [
    { label: "Analytics & Reports", icon: BarChart3, to: "/admin/analytics" },
    { label: "Hiring Funnel", icon: TrendingUp, to: "/admin/hiring-funnel" },
    { label: "Reports", icon: FileText, to: "/admin/reports" },
  ]},
  { section: "COMMUNICATION", items: [
    { label: "Notifications", icon: Bell, badge: 8, to: "/admin/notifications" },
    { label: "Email Templates", icon: Mail, to: "/admin/email-templates" },
  ]},
  { section: "SETTINGS", items: [
    { label: "My Profile", icon: User, to: "/admin/profile" },
    { label: "Settings", icon: Settings, to: "/admin/settings" },
    { label: "Career Page", icon: LayoutDashboard, to: "/admin/career-page" },
    { label: "Audit Logs", icon: FileText, to: "/admin/audit-logs" },
  ]},
];

const stats = [
  { label: "Total Jobs", value: "24", trend: "+12%", icon: Briefcase, tone: "bg-primary/10 text-primary" },
  { label: "Active Jobs", value: "16", trend: "+14%", icon: Briefcase, tone: "bg-success/10 text-success" },
  { label: "Total Candidates", value: "1,248", trend: "+18%", icon: Users, tone: "bg-purple-accent/10 text-purple-accent" },
  { label: "Applications Received", value: "856", trend: "+22%", icon: FileText, tone: "bg-info/10 text-info" },
];

const secondary = [
  { label: "Screening Pending", value: "128", icon: Hourglass, tone: "bg-warning/15 text-warning" },
  { label: "Assessment Pending", value: "94", icon: Edit3, tone: "bg-purple-accent/10 text-purple-accent" },
  { label: "Interviews Scheduled", value: "36", icon: CalendarClock, tone: "bg-info/10 text-info" },
  { label: "Offers Sent", value: "12", icon: Send, tone: "bg-primary/10 text-primary" },
  { label: "Hired Candidates", value: "18", icon: UserCheck, tone: "bg-success/10 text-success" },
  { label: "Rejected Candidates", value: "241", icon: UserX, tone: "bg-destructive/10 text-destructive" },
];

const funnel = [
  { stage: "Applications", value: 856, pct: 100, color: "bg-primary" },
  { stage: "Screening", value: 342, pct: 40, color: "bg-purple-accent" },
  { stage: "Assessment", value: 148, pct: 17, color: "bg-warning" },
  { stage: "Interview", value: 54, pct: 6, color: "bg-success" },
  { stage: "Offer", value: 12, pct: 1.4, color: "bg-info" },
  { stage: "Hired", value: 18, pct: 2.1, color: "bg-primary/70" },
];

const topJobs = [
  { title: "Full Stack Developer", dept: "Engineering", apps: 48, icon: Code, tone: "bg-primary/10 text-primary" },
  { title: "Product Manager", dept: "Product", apps: 32, icon: ShoppingBag, tone: "bg-warning/15 text-warning" },
  { title: "UI/UX Designer", dept: "Design", apps: 28, icon: Palette, tone: "bg-purple-accent/10 text-purple-accent" },
  { title: "Data Analyst", dept: "Data", apps: 26, icon: BarChart3, tone: "bg-info/10 text-info" },
  { title: "DevOps Engineer", dept: "Engineering", apps: 24, icon: Cloud, tone: "bg-success/10 text-success" },
];

const ats = [
  { label: "80 - 100 (Excellent)", value: "312 (25%)", color: "bg-success" },
  { label: "60 - 79 (Good)", value: "496 (40%)", color: "bg-info" },
  { label: "40 - 59 (Average)", value: "328 (26%)", color: "bg-warning" },
  { label: "20 - 39 (Poor)", value: "92 (7%)", color: "bg-primary" },
  { label: "0 - 19 (Very Poor)", value: "20 (2%)", color: "bg-destructive" },
];

const activities = [
  { icon: FileText, tone: "bg-info/10 text-info", title: "New application received for", strong: "Full Stack Developer", meta: "by Priya Singh", time: "2m ago" },
  { icon: Edit3, tone: "bg-warning/15 text-warning", title: "Assessment completed by", strong: "Rohit Kumar", meta: "for Product Manager", time: "15m ago" },
  { icon: Calendar, tone: "bg-purple-accent/10 text-purple-accent", title: "Interview scheduled with", strong: "Ananya Das", meta: "for UI/UX Designer", time: "1h ago" },
  { icon: Send, tone: "bg-primary/10 text-primary", title: "Offer sent to", strong: "Vikram Patel", meta: "for DevOps Engineer", time: "3h ago" },
  { icon: UserCheck, tone: "bg-success/10 text-success", title: "Candidate hired", strong: "Sneha Iyer", meta: "for Data Analyst", time: "5h ago" },
];

const interviews = [
  { name: "Arjun Mehta", role: "Senior Developer", date: "May 31, 2025", time: "11:00 AM", type: "Technical", tone: "bg-info/10 text-info" },
  { name: "Neha Verma", role: "Product Manager", date: "May 31, 2025", time: "02:00 PM", type: "HR Interview", tone: "bg-purple-accent/10 text-purple-accent" },
  { name: "Rohit Kumar", role: "Data Analyst", date: "Jun 1, 2025", time: "10:00 AM", type: "AI Interview", tone: "bg-primary/10 text-primary" },
  { name: "Priya Singh", role: "UI/UX Designer", date: "Jun 1, 2025", time: "03:30 PM", type: "Technical", tone: "bg-info/10 text-info" },
];

function AdminDashboard() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = React.useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("admin_logged_in") === "true";
    }
    return false;
  });

  const [currentUser, setCurrentUser] = React.useState(() => {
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

  const [activeTab, setActiveTab] = React.useState("login");
  const [loginEmail, setLoginEmail] = React.useState("");
  const [loginPassword, setLoginPassword] = React.useState("");
  const [signupName, setSignupName] = React.useState("");
  const [signupEmail, setSignupEmail] = React.useState("");
  const [signupPassword, setSignupPassword] = React.useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);
  const [isMounted, setIsMounted] = React.useState(false);
  const location = useLocation();
  const pathname = location.pathname;

  React.useEffect(() => {
    setIsMounted(true);
    // Check initial session
    authService.getCurrentSessionProfile().then((profile) => {
      if (profile && profile.role === "admin") {
        setIsLoggedIn(true);
        setCurrentUser({ name: profile.name || profile.email, email: profile.email });
        localStorage.setItem("admin_logged_in", "true");
        localStorage.setItem("admin_user", JSON.stringify({ name: profile.name || profile.email, email: profile.email }));
      } else {
        setIsLoggedIn(false);
        localStorage.removeItem("admin_logged_in");
        localStorage.removeItem("admin_user");
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_OUT") {
        setIsLoggedIn(false);
        localStorage.removeItem("admin_logged_in");
        localStorage.removeItem("admin_user");
        return;
      }
      
      if (session?.user) {
        const profile = await authService.getCurrentSessionProfile();
        if (profile && profile.role === "admin") {
          setIsLoggedIn(true);
          setCurrentUser({ name: profile.name || profile.email, email: profile.email });
          localStorage.setItem("admin_logged_in", "true");
          localStorage.setItem("admin_user", JSON.stringify({ name: profile.name || profile.email, email: profile.email }));
        } else {
          setIsLoggedIn(false);
          localStorage.removeItem("admin_logged_in");
          localStorage.removeItem("admin_user");
        }
      } else {
        // Fallback for simulated local storage session
        const active = localStorage.getItem("thinker_place_admin_active_session");
        if (active) {
          const profile = JSON.parse(active);
          if (profile.role === "admin") {
            setIsLoggedIn(true);
            setCurrentUser({ name: profile.name || profile.email, email: profile.email });
            localStorage.setItem("admin_logged_in", "true");
            localStorage.setItem("admin_user", JSON.stringify({ name: profile.name || profile.email, email: profile.email }));
            return;
          } else {
            setIsLoggedIn(false);
            localStorage.removeItem("admin_logged_in");
            localStorage.removeItem("admin_user");
          }
        } else {
          setIsLoggedIn(false);
          localStorage.removeItem("admin_logged_in");
          localStorage.removeItem("admin_user");
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!loginEmail || !loginPassword) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      const profile = await authService.signIn(loginEmail, loginPassword);
      if (profile.role !== "admin") {
        await authService.signOut();
        setError("Access Denied: Candidate accounts cannot access the HR Admin panel.");
        return;
      }

      const adminUser = { name: profile.name || profile.email, email: profile.email };
      localStorage.setItem("admin_logged_in", "true");
      localStorage.setItem("admin_user", JSON.stringify(adminUser));
      setCurrentUser(adminUser);
      setIsLoggedIn(true);
      setSuccess("Logged in successfully!");
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setSuccess("");
    try {
      const profile = await authService.signInWithGoogle("admin", "/admin");
      if (profile.id !== "redirecting") {
        if (profile.role !== "admin") {
          await authService.signOut();
          setError("Access Denied: Candidate accounts cannot access the HR Admin panel.");
          return;
        }
        const adminUser = { name: profile.name || profile.email, email: profile.email };
        localStorage.setItem("admin_logged_in", "true");
        localStorage.setItem("admin_user", JSON.stringify(adminUser));
        setCurrentUser(adminUser);
        setIsLoggedIn(true);
        setSuccess("Logged in with Google successfully!");
      }
    } catch (err: any) {
      setError(err.message || "Google sign-in failed.");
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!signupName || !signupEmail || !signupPassword || !signupConfirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (signupPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      await authService.signUp(signupEmail, signupPassword, signupName, "admin");
      
      // Auto login admin
      try {
        const profile = await authService.signIn(signupEmail, signupPassword);
        if (profile.role !== "admin") {
          await authService.signOut();
          setError("Access Denied: Created account is not an admin.");
          return;
        }
        const adminUser = { name: profile.name || profile.email, email: profile.email };
        localStorage.setItem("admin_logged_in", "true");
        localStorage.setItem("admin_user", JSON.stringify(adminUser));
        setCurrentUser(adminUser);
        setIsLoggedIn(true);
        setSuccess("Administrator account created and logged in!");
      } catch (loginErr) {
        setSuccess("Administrator registration initiated! Please check your email to verify your account.");
        setSignupName("");
        setSignupEmail("");
        setSignupPassword("");
        setSignupConfirmPassword("");
        setActiveTab("login");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    }
  };

  const handleLogout = async () => {
    await authService.signOut();
    localStorage.removeItem("admin_logged_in");
    localStorage.removeItem("admin_user");
    setIsLoggedIn(false);
  };

  if (!isMounted) return null;

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4 md:p-8 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-accent/5 to-info/15 -z-10" />
        <div className="absolute top-6 left-6 flex items-center gap-3">
          <Link to="/">
            <Button variant="ghost" className="gap-2 rounded-xl">
              <ArrowLeft className="h-4 w-4" /> Back to Home
            </Button>
          </Link>
        </div>

        <Card className="w-full max-w-4xl overflow-hidden rounded-[2rem] border-border shadow-elevate bg-card grid md:grid-cols-2 animate-scale-up">
          {/* Left Side: Enterprise branding */}
          <div className="relative hidden md:flex flex-col justify-between p-8 text-primary-foreground bg-gradient-to-br from-primary via-primary-hover to-purple-accent overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
            
            <div className="flex items-center gap-3 relative z-10 bg-white/90 p-2.5 rounded-2xl w-fit shadow-soft">
              <img src="/logo.png" alt="THINKER PLACE Logo" className="h-10 w-auto object-contain" />
            </div>

            <div className="relative z-10 my-8">
              <Badge className="bg-white/20 text-white border-transparent hover:bg-white/20 mb-4 gap-1.5 px-3 py-1">
                <Sparkles className="h-3.5 w-3.5" /> Enterprise AI Platform
              </Badge>
              <h2 className="text-3xl font-black leading-tight tracking-tight">
                Supercharge your recruitment pipeline with AI.
              </h2>
              <p className="mt-4 text-sm opacity-80">
                Automated screening, dynamic interviews, bias-free evaluations, and real-time candidate analytics all in one unified dashboard.
              </p>
            </div>

            <div className="relative z-10 text-xs opacity-75">
              © 2026 THINKER PLACE. All rights reserved. Enterprise Console v3.4
            </div>
          </div>

          {/* Right Side: Authentication Forms */}
          <div className="p-8 flex flex-col justify-center">
            <div className="mb-6">
              <h1 className="text-2xl font-bold">Admin Console</h1>
              <p className="text-xs text-muted-foreground mt-1">
                Enter your credentials to access the recruitment dashboard.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium flex gap-2 items-start animate-fade-in">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>{error}</div>
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 rounded-xl bg-success/10 border border-success/20 text-success text-xs font-medium flex gap-2 items-start animate-fade-in">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <div>{success}</div>
              </div>
            )}

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid grid-cols-2 mb-6 w-full rounded-xl p-1 bg-muted">
                <TabsTrigger value="login" className="rounded-lg py-2">Sign In</TabsTrigger>
                <TabsTrigger value="signup" className="rounded-lg py-2">Register HR</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Work Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="email"
                        placeholder="name@company.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="pl-10 h-11 rounded-xl bg-muted/40 border-border/80 focus:border-primary/50"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="pl-10 h-11 rounded-xl bg-muted/40 border-border/80 focus:border-primary/50"
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full h-11 rounded-xl font-bold shadow-soft">
                    Log In to Console
                  </Button>
                </form>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground font-semibold">Or continue with</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGoogleLogin}
                  className="w-full h-11 rounded-xl font-semibold gap-2 border-border shadow-soft bg-background hover:bg-muted/50"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  Google
                </Button>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="text"
                        placeholder="Rahul Sharma"
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        className="pl-10 h-11 rounded-xl bg-muted/40 border-border/80 focus:border-primary/50"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="email"
                        placeholder="name@company.com"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        className="pl-10 h-11 rounded-xl bg-muted/40 border-border/80 focus:border-primary/50"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        className="pl-10 h-11 rounded-xl bg-muted/40 border-border/80 focus:border-primary/50"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={signupConfirmPassword}
                        onChange={(e) => setSignupConfirmPassword(e.target.value)}
                        className="pl-10 h-11 rounded-xl bg-muted/40 border-border/80 focus:border-primary/50"
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full h-11 rounded-xl font-bold shadow-soft">
                    Register HR Administrator
                  </Button>
                </form>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground font-semibold">Or continue with</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGoogleLogin}
                  className="w-full h-11 rounded-xl font-semibold gap-2 border-border shadow-soft bg-background hover:bg-muted/50"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  Google
                </Button>
              </TabsContent>
            </Tabs>

            <div className="mt-6 border-t border-border pt-4 text-center">
              <span className="text-xs text-muted-foreground">Are you a candidate? </span>
              <Link to="/candidate" className="text-xs font-semibold text-primary hover:underline">
                Go to Candidate Portal
              </Link>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-muted/40 flex overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm animate-fade-in" onClick={() => setMobileSidebarOpen(false)} />
          <aside className="relative flex w-64 flex-col border-r border-border bg-card h-screen animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between px-5 h-16 shrink-0 border-b border-border">
              <div className="flex items-center gap-3">
                <img src="/logo.png" alt="THINKER PLACE Logo" className="h-11 w-auto object-contain" />
              </div>
              <Button variant="ghost" size="icon" onClick={() => setMobileSidebarOpen(false)} className="rounded-xl h-8 w-8">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4 custom-scrollbar">
              {sidebar.map((g, i) => (
                <div key={i}>
                  {g.section && <div className="px-3 pb-2 text-[10px] font-bold tracking-widest text-muted-foreground">{g.section}</div>}
                  <ul className="space-y-1">
                    {g.items.map((it: any) => (
                      <li key={it.label}>
                        <Link to={it.to} onClick={() => setMobileSidebarOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${pathname === it.to ? "bg-primary text-primary-foreground shadow-soft" : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"}`}>
                          <it.icon className="h-[18px] w-[18px] shrink-0" />
                          <span className="truncate flex-1">{it.label}</span>
                          {it.badge && <Badge className="bg-destructive text-destructive-foreground h-5 px-1.5 text-[10px]">{it.badge}</Badge>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            <div className="p-3 border-t border-border space-y-2">
              <Link to="/admin/profile" onClick={() => setMobileSidebarOpen(false)} className="flex items-center gap-2 p-2 rounded-xl hover:bg-muted cursor-pointer transition">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground text-xs font-bold">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <div className="text-sm font-semibold truncate">{currentUser.name}</div>
                  <div className="text-[11px] text-muted-foreground truncate">{currentUser.email}</div>
                </div>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="w-full justify-start gap-2 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive">
                <LogOut className="h-4 w-4" /> Sign Out
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-border bg-card sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-5 h-16 shrink-0 border-b border-border">
          <img src="/logo.png" alt="THINKER PLACE Logo" className="h-11 w-auto object-contain" />
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4 custom-scrollbar">
          {sidebar.map((g, i) => (
            <div key={i}>
              {g.section && <div className="px-3 pb-2 text-[10px] font-bold tracking-widest text-muted-foreground">{g.section}</div>}
              <ul className="space-y-1">
                {g.items.map((it: any) => (
                  <li key={it.label}>
                    <Link to={it.to} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${pathname === it.to ? "bg-primary text-primary-foreground shadow-soft" : "text-foreground hover:bg-muted"}`}>
                      <it.icon className="h-[18px] w-[18px] shrink-0" />
                      <span className="truncate flex-1">{it.label}</span>
                      {it.badge && <Badge className="bg-destructive text-destructive-foreground h-5 px-1.5 text-[10px]">{it.badge}</Badge>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="p-3 border-t border-border space-y-2">
          <Link to="/admin/profile" className="flex items-center gap-2 p-2 rounded-xl hover:bg-muted cursor-pointer transition">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground text-xs font-bold">
              {currentUser.name.charAt(0)}
            </div>
            <div className="min-w-0 flex-1 text-left">
              <div className="text-sm font-semibold truncate">{currentUser.name}</div>
              <div className="text-[11px] text-muted-foreground truncate">{currentUser.email}</div>
            </div>
          </Link>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="w-full justify-start gap-2 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive">
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-card/80 backdrop-blur-md border-b border-border">
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-4 md:px-8 h-16">
            <button onClick={() => setMobileSidebarOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl hover:bg-muted"><Menu className="h-5 w-5"/></button>
            <div className="relative min-w-0 max-w-2xl">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search candidates, jobs, skills..." className="pl-10 pr-16 h-10 rounded-xl bg-muted/50 border-transparent" />
              <kbd className="hidden md:inline-flex absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">Ctrl + K</kbd>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className="rounded-xl gap-2"><Plus className="h-4 w-4"/> Create <ChevronDown className="h-4 w-4"/></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-soft border-border">
                  <DropdownMenuItem onClick={() => navigate({ to: "/admin/jobs" })} className="cursor-pointer gap-2 rounded-lg m-1">
                    <Briefcase className="h-4 w-4 text-muted-foreground" /> New Job
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate({ to: "/admin/candidates" })} className="cursor-pointer gap-2 rounded-lg m-1">
                    <Users className="h-4 w-4 text-muted-foreground" /> New Candidate
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate({ to: "/admin/interviews" })} className="cursor-pointer gap-2 rounded-lg m-1">
                    <Video className="h-4 w-4 text-muted-foreground" /> Schedule Interview
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Link to="/admin/notifications" className="relative grid h-10 w-10 place-items-center rounded-xl hover:bg-muted text-foreground transition">
                <Bell className="h-[18px] w-[18px]"/>
                <span className="absolute top-1.5 right-1.5 h-4 w-4 grid place-items-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground">8</span>
              </Link>
              <Link to="/admin/calendar" className="hidden sm:grid h-10 w-10 place-items-center rounded-xl hover:bg-muted text-foreground transition">
                <Calendar className="h-[18px] w-[18px]"/>
              </Link>
              <button onClick={() => toast.info("Email feature coming soon!")} className="hidden sm:grid h-10 w-10 place-items-center rounded-xl hover:bg-muted text-foreground transition">
                <Mail className="h-[18px] w-[18px]"/>
              </button>
              <Link to="/admin/profile" className="ml-1 flex items-center gap-2 rounded-xl border border-border px-3 py-2 hover:bg-muted transition cursor-pointer">
                <div className="hidden sm:block text-xs">
                  <div className="font-semibold leading-tight">{currentUser.name}</div>
                  <div className="text-muted-foreground leading-tight">HR Admin</div>
                </div>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
