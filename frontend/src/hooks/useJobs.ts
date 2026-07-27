// src/hooks/useJobs.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { jobService, JobData } from "@/services/jobService";
import { JobStatusType } from "@/constants";
import { useRealtimeSubscription } from "./useRealtimeSubscription";

export function useJobs(filters?: { status?: JobStatusType; search?: string }) {
  const queryClient = useQueryClient();

  useRealtimeSubscription("jobs", ["jobs"]);

  const {
    data: jobs = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["jobs", filters],
    queryFn: () => jobService.getJobs(filters),
  });

  const createMutation = useMutation({
    mutationFn: (job: Omit<JobData, "id" | "created_at" | "updated_at">) =>
      jobService.createJob(job),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboardData"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, job }: { id: string; job: Partial<JobData> }) =>
      jobService.updateJob(id, job),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboardData"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => jobService.deleteJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboardData"] });
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => jobService.duplicateJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboardData"] });
    },
  });

  return {
    jobs,
    isLoading,
    error,
    createJob: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    createError: createMutation.error,
    updateJob: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    updateError: updateMutation.error,
    deleteJob: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    duplicateJob: duplicateMutation.mutateAsync,
    isDuplicating: duplicateMutation.isPending,
  };
}
