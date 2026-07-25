import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";

export const Route = createFileRoute("/admin/reports")({
  component: AdminReports,
});

function AdminReports() {
  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto overflow-x-hidden">
      <h1 className="text-2xl md:text-3xl font-bold">Reports</h1>
      <p className="text-sm text-muted-foreground mt-1">Export custom recruitment data and monthly statistics.</p>
    </main>
  );
}
