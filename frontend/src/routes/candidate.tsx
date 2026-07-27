import { createFileRoute, Link, Outlet, useRouter } from "@tanstack/react-router";
import * as React from "react";
import { supabase } from "@/lib/supabaseClient";
import { authService } from "@/services/authService";
import { CandidateLayout } from "@/components/candidate/CandidateLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Sparkles,
  Mail,
  Lock,
  User,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

type CandidateSearch = {
  redirect?: string;
};

export const Route = createFileRoute("/candidate")({
  validateSearch: (search: Record<string, unknown>): CandidateSearch => {
    return {
      redirect: search.redirect as string | undefined,
    };
  },
  component: CandidatePortal,
});

function CandidatePortal() {
  const router = useRouter();
  const search = Route.useSearch();
  const redirectUrl = search.redirect;

  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [currentUser, setCurrentUser] = React.useState<any>(null);

  const [activeTab, setActiveTab] = React.useState("login");
  const [loginEmail, setLoginEmail] = React.useState("");
  const [loginPassword, setLoginPassword] = React.useState("");
  const [signupName, setSignupName] = React.useState("");
  const [signupEmail, setSignupEmail] = React.useState("");
  const [signupPassword, setSignupPassword] = React.useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = React.useState("");

  // Step 2 Fields
  const [signupStep, setSignupStep] = React.useState(1);
  const [signupPhone, setSignupPhone] = React.useState("");
  const [signupLinkedin, setSignupLinkedin] = React.useState("");
  const [signupExperience, setSignupExperience] = React.useState("");
  const [signupRole, setSignupRole] = React.useState("");

  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");

  React.useEffect(() => {
    // Check initial session
    authService.getCurrentSessionProfile().then((profile) => {
      if (profile && profile.role === "candidate") {
        setIsLoggedIn(true);
        setCurrentUser(profile);
      } else {
        setIsLoggedIn(false);
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_OUT") {
        setIsLoggedIn(false);
        setCurrentUser(null);
        setLoading(false);
        return;
      }

      if (session?.user) {
        const profile = await authService.getCurrentSessionProfile();
        if (profile && profile.role === "candidate") {
          setIsLoggedIn(true);
          setCurrentUser(profile);
        } else {
          setIsLoggedIn(false);
          setCurrentUser(null);
        }
      } else {
        // Fallback for simulated local storage session
        const active = localStorage.getItem("thinker_place_candidate_active_session");
        if (active) {
          const profile = JSON.parse(active);
          if (profile.role === "candidate") {
            setIsLoggedIn(true);
            setCurrentUser(profile);
            setLoading(false);
            return;
          } else {
            setIsLoggedIn(false);
            setCurrentUser(null);
          }
        } else {
          setIsLoggedIn(false);
          setCurrentUser(null);
        }
      }
      setLoading(false);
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
      setIsLoggedIn(true);
      setCurrentUser(profile);
      setSuccess("Logged in successfully!");
      if (redirectUrl) {
        router.navigate({ to: redirectUrl });
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setSuccess("");
    try {
      const profile = await authService.signInWithGoogle("candidate", redirectUrl);
      if (profile.id !== "redirecting") {
        setIsLoggedIn(true);
        setCurrentUser(profile);
        setSuccess("Logged in with Google successfully!");
        if (redirectUrl) {
          router.navigate({ to: redirectUrl });
        }
      }
    } catch (err: any) {
      setError(err.message || "Google sign-in failed.");
    }
  };

  const handleLinkedInLogin = async () => {
    setError("");
    setSuccess("");
    try {
      const profile = await authService.signInWithLinkedIn("candidate", redirectUrl);
      if (profile.id !== "redirecting") {
        setIsLoggedIn(true);
        setCurrentUser(profile);
        setSuccess("Logged in with LinkedIn successfully!");
        if (redirectUrl) {
          router.navigate({ to: redirectUrl });
        }
      }
    } catch (err: any) {
      setError(err.message || "LinkedIn sign-in failed.");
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
      await authService.signUp(signupEmail, signupPassword, signupName, "candidate");

      // Auto login candidate
      try {
        const profile = await authService.signIn(signupEmail, signupPassword);
        setIsLoggedIn(true);
        setCurrentUser(profile);
        setSuccess("Candidate account created and logged in!");
        if (redirectUrl) {
          router.navigate({ to: redirectUrl });
        }
      } catch (loginErr) {
        setSuccess("Registration successful! Please sign in.");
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

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary" />
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-muted/20 flex items-center justify-center p-4 md:p-8 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-accent/5 to-info/15 -z-10" />
        <div className="absolute top-6 left-6 flex items-center gap-3">
          <Link to="/">
            <Button variant="ghost" className="gap-2 rounded-xl">
              <ArrowLeft className="h-4 w-4" /> Back to Home
            </Button>
          </Link>
        </div>

        <Card className="w-full max-w-4xl overflow-hidden rounded-[2rem] border-border shadow-elevate bg-card grid md:grid-cols-2 animate-scale-up">
          {/* Left Side: Candidate branding */}
          <div className="relative hidden md:flex flex-col justify-between p-8 text-primary-foreground bg-gradient-to-br from-primary via-purple-accent to-purple-accent/80 overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />

            <div className="flex items-center gap-3 relative z-10 bg-white/90 p-2.5 rounded-2xl w-fit shadow-soft">
              <img
                src="/logo.png"
                alt="THINKER PLACE Logo"
                className="h-10 w-auto object-contain"
              />
            </div>

            <div className="relative z-10 my-8">
              <Badge className="bg-white/20 text-white border-transparent hover:bg-white/20 mb-4 gap-1.5 px-3 py-1">
                <Sparkles className="h-3.5 w-3.5" /> Start Your Journey
              </Badge>
              <h2 className="text-3xl font-black leading-tight tracking-tight">
                Unlock opportunities and fast-track your application.
              </h2>
              <p className="mt-4 text-sm opacity-80">
                Create a candidate profile, track applications in real-time, take assessments, and
                schedule interviews with our recruitment team.
              </p>
            </div>

            <div className="relative z-10 text-xs opacity-75">
              © 2026 THINKER PLACE. All rights reserved. Careers Portal.
            </div>
          </div>

          {/* Right Side: Signin / Signup Tabs */}
          <div className="p-8 flex flex-col justify-center">
            <div className="mb-6">
              <h1 className="text-2xl font-bold">Careers Portal</h1>
              <p className="text-xs text-muted-foreground mt-1">
                Sign in to view job openings, assessments, and status updates.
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
                <TabsTrigger value="login" className="rounded-lg py-2">
                  Sign In
                </TabsTrigger>
                <TabsTrigger value="signup" className="rounded-lg py-2">
                  Sign Up
                </TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="email"
                        placeholder="name@example.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="pl-10 rounded-xl h-11 border-border bg-muted/30 focus-visible:bg-background"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        Password
                      </label>
                      <a href="#" className="text-xs text-primary font-semibold hover:underline">
                        Forgot password?
                      </a>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="pl-10 rounded-xl h-11 border-border bg-muted/30 focus-visible:bg-background"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-11 rounded-xl font-semibold gap-2 mt-2 shadow-soft"
                  >
                    Sign In
                  </Button>
                </form>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground font-semibold">
                      Or continue with
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGoogleLogin}
                    className="w-full h-11 rounded-xl font-semibold gap-2 border-border shadow-soft bg-background hover:bg-muted/50"
                  >
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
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
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLinkedInLogin}
                    className="w-full h-11 rounded-xl font-semibold gap-2 border-border shadow-soft bg-background hover:bg-muted/50"
                  >
                    <svg
                      className="h-4 w-4 shrink-0 text-[#0A66C2]"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                    LinkedIn
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignup} className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="text"
                        placeholder="Priya Sharma"
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        className="pl-10 rounded-xl h-11 border-border bg-muted/30 focus-visible:bg-background"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="email"
                        placeholder="name@example.com"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        className="pl-10 rounded-xl h-11 border-border bg-muted/30 focus-visible:bg-background"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="password"
                          placeholder="••••••••"
                          value={signupPassword}
                          onChange={(e) => setSignupPassword(e.target.value)}
                          className="pl-10 rounded-xl h-11 border-border bg-muted/30 focus-visible:bg-background"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        Confirm
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="password"
                          placeholder="••••••••"
                          value={signupConfirmPassword}
                          onChange={(e) => setSignupConfirmPassword(e.target.value)}
                          className="pl-10 rounded-xl h-11 border-border bg-muted/30 focus-visible:bg-background"
                        />
                      </div>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-11 rounded-xl font-semibold gap-2 mt-3 shadow-soft"
                  >
                    Complete & Create Account <ArrowRight className="h-4 w-4" />
                  </Button>
                </form>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground font-semibold">
                      Or continue with
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGoogleLogin}
                    className="w-full h-11 rounded-xl font-semibold gap-2 border-border shadow-soft bg-background hover:bg-muted/50"
                  >
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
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
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLinkedInLogin}
                    className="w-full h-11 rounded-xl font-semibold gap-2 border-border shadow-soft bg-background hover:bg-muted/50"
                  >
                    <svg
                      className="h-4 w-4 shrink-0 text-[#0A66C2]"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                    LinkedIn
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <CandidateLayout>
      <Outlet />
    </CandidateLayout>
  );
}
