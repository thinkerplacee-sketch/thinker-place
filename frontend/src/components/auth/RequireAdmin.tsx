// src/components/auth/RequireAdmin.tsx
import * as React from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ShieldAlert, ArrowLeft } from "lucide-react";

interface RequireAdminProps {
  children: React.ReactNode;
}

export function RequireAdmin({ children }: RequireAdminProps) {
  const { user, isLoading, logout } = useAuth();

  React.useEffect(() => {
    if (user && user.role !== "admin") {
      // Auto sign out candidates attempting to access admin routes
      logout();
    }
  }, [user, logout]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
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

        <div className="w-full max-w-md p-8 rounded-[2rem] border border-border shadow-elevate bg-card text-center space-y-6">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-destructive/10 text-destructive grid place-items-center">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Access Denied</h1>
            <p className="text-sm text-muted-foreground">
              Candidate registration is not permitted here. HR Administrator accounts must use a
              corporate email address.
            </p>
          </div>
          <div className="pt-2">
            <Link to="/candidate">
              <Button className="w-full h-11 rounded-xl font-semibold shadow-soft">
                Switch to Candidate Portal
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
export default RequireAdmin;
