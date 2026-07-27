import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboardService";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/admin/hiring-funnel")({
  component: AdminHiringFunnel,
});

function AdminHiringFunnel() {
  const { data, isLoading } = useQuery({
    queryKey: ["adminDashboardData"],
    queryFn: () => dashboardService.getAdminDashboardData(),
    refetchInterval: 10000,
  });

  if (isLoading)
    return (
      <div className="p-8 flex justify-center items-center h-full">
        <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
      </div>
    );
  if (!data) return <div className="p-8">Error loading funnel data.</div>;

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 w-full max-w-full overflow-y-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Hiring Funnel</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track pipeline progression stages from application to hiring.
        </p>
      </div>

      <Card className="rounded-2xl border-border shadow-soft max-w-3xl">
        <CardContent className="p-6 md:p-8">
          <div className="space-y-6">
            {data.funnel.map((f, i) => (
              <div
                key={f.stage}
                className="grid grid-cols-[100px_minmax(0,1fr)_60px] items-center gap-4"
              >
                <span className="text-sm font-semibold truncate">{f.stage}</span>
                <div className="relative h-12 w-full bg-muted/30 rounded-xl overflow-hidden">
                  <div
                    className={`absolute top-0 bottom-0 left-0 ${f.color} flex items-center px-4 text-white font-bold text-sm transition-all duration-500`}
                    style={{ width: `${f.pct}%`, minWidth: f.value > 0 ? "2rem" : "0" }}
                  >
                    {f.value > 0 && f.value}
                  </div>
                </div>
                <span className="text-right font-bold text-muted-foreground">{f.pct}%</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
