// src/components/auth/ProtectedRoute.tsx
import * as React from "react";
import { useAuth } from "@/hooks/useAuth";

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function ProtectedRoute({ children, fallback }: ProtectedRouteProps) {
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
      fallback || (
        <div className="min-h-screen bg-muted/20 flex items-center justify-center p-4">
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold">Session Required</h2>
            <p className="text-sm text-muted-foreground">Please log in to access this page.</p>
          </div>
        </div>
      )
    );
  }

  return <>{children}</>;
}
export default ProtectedRoute;
