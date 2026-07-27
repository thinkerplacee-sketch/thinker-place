import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationService, ApplicationData } from "@/services/applicationService";
import { ApplicationStatusType } from "@/constants";
import { useRealtimeSubscription } from "./useRealtimeSubscription";
import { authService } from "@/services/authService";

export function useApplications(filters?: {
  jobId?: string;
  candidateId?: string;
  status?: ApplicationStatusType;
}) {
  const queryClient = useQueryClient();

  useRealtimeSubscription("applications", ["applications"]);

  const { data: currentUser, isLoading: isUserLoading } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => authService.getCurrentSessionProfile(),
    staleTime: 1000 * 60 * 5,
  });

  const activeFilters = { ...filters };
  if (currentUser && currentUser.role === "candidate") {
    activeFilters.candidateId = currentUser.id;
  }

  const {
    data: applications = [],
    isLoading: isQueryLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["applications", activeFilters],
    queryFn: () => applicationService.getApplications(activeFilters),
    enabled: currentUser !== undefined,
  });

  const isLoading = isQueryLoading || isUserLoading;

  const applyMutation = useMutation({
    mutationFn: ({
      candidateId,
      jobId,
      data,
    }: {
      candidateId: string;
      jobId: string;
      data?: { resumeUrl?: string | null; answers?: any };
    }) => applicationService.createApplication(candidateId, jobId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboardData"] });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ApplicationStatusType }) =>
      applicationService.updateApplicationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboardData"] });
    },
  });

  const updateAtsScoreMutation = useMutation({
    mutationFn: ({ id, score }: { id: string; score: number }) =>
      applicationService.updateAtsScore(id, score),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboardData"] });
    },
  });

  return {
    applications,
    isLoading,
    error,
    refetch,
    apply: applyMutation.mutateAsync,
    isApplying: applyMutation.isPending,
    applyError: applyMutation.error,
    updateStatus: updateStatusMutation.mutateAsync,
    isUpdatingStatus: updateStatusMutation.isPending,
    updateAtsScore: updateAtsScoreMutation.mutateAsync,
    isUpdatingAtsScore: updateAtsScoreMutation.isPending,
  };
}
