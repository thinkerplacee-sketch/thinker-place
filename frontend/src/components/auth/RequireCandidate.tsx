// src/components/auth/RequireCandidate.tsx
import * as React from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ShieldAlert, ArrowLeft } from "lucide-react";

interface RequireCandidateProps {
  children: React.ReactNode;
}

export function RequireCandidate({ children }: RequireCandidateProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-muted/20 flex items-center justify-center p-4 text-center">
        <div className="w-full max-w-md p-8 rounded-[2rem] border border-border shadow-elevate bg-card space-y-6">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-primary/10 text-primary grid place-items-center">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold">Authentication Required</h1>
            <p className="text-sm text-muted-foreground">
              Please sign in to access your Candidate console.
            </p>
          </div>
          <Link to="/candidate">
            <Button className="w-full h-11 rounded-xl font-semibold shadow-soft">
              Go to login
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
export default RequireCandidate;
