// src/components/ErrorBoundary.tsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an unhandled rendering crash:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-muted/20 flex items-center justify-center p-4 text-center">
          <div className="w-full max-w-md p-8 rounded-[2rem] border border-border shadow-elevate bg-card space-y-6">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-destructive/10 text-destructive grid place-items-center">
              <ShieldAlert className="h-8 w-8" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-foreground">Something went wrong</h1>
              <p className="text-sm text-muted-foreground">
                An unexpected rendering error occurred. Please try reloading the view.
              </p>
              {this.state.error && (
                <div className="p-3 bg-muted/50 rounded-lg text-left text-xs font-mono overflow-auto max-h-32 text-destructive border border-border mt-2">
                  {this.state.error.message}
                </div>
              )}
            </div>
            <Button
              className="w-full h-11 rounded-xl font-semibold shadow-soft"
              onClick={() => window.location.reload()}
            >
              Retry & Reload
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
export default ErrorBoundary;
