// src/hooks/useDashboard.ts
import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboardService";
import { useRealtimeSubscription } from "./useRealtimeSubscription";

export function useDashboard() {
  useRealtimeSubscription("jobs", ["adminDashboardData"]);
  useRealtimeSubscription("applications", ["adminDashboardData"]);
  useRealtimeSubscription("interviews", ["adminDashboardData"]);
  useRealtimeSubscription("audit_logs", ["adminDashboardData"]);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["adminDashboardData"],
    queryFn: () => dashboardService.getAdminDashboardData(),
    refetchInterval: 5000, // Refresh dashboard widgets automatically every 5 seconds
  });

  return {
    data,
    isLoading,
    error,
    refetch,
  };
}
