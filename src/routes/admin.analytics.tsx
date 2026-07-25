import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";

export const Route = createFileRoute("/admin/analytics")({
  component: AdminAnalytics,
});

function AdminAnalytics() {
  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      <h1 className="text-2xl md:text-3xl font-bold">Analytics & Reports</h1>
      <p className="text-sm text-muted-foreground mt-1">Monitor hiring conversions, metrics, and funnel charts.</p>
    </main>
  );
}
