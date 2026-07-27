// src/hooks/useInterviews.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { interviewService, InterviewData } from "@/services/interviewService";
import { InterviewStatusType } from "@/constants";
import { useRealtimeSubscription } from "./useRealtimeSubscription";

export function useInterviews(filters?: { applicationId?: string; status?: InterviewStatusType }) {
  const queryClient = useQueryClient();

  useRealtimeSubscription("interviews", ["interviews"]);

  const {
    data: interviews = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["interviews", filters],
    queryFn: () => interviewService.getInterviews(filters),
  });

  const scheduleMutation = useMutation({
    mutationFn: (interview: Omit<InterviewData, "id" | "created_at" | "updated_at">) =>
      interviewService.scheduleInterview(interview),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["interviews"] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["calendarEvents"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboardData"] });
    },
  });

  const evaluateMutation = useMutation({
    mutationFn: ({
      id,
      score,
      feedback,
      recommendation,
      status,
    }: {
      id: string;
      score: number;
      feedback: string;
      recommendation: string;
      status?: InterviewStatusType;
    }) => interviewService.updateInterviewResult(id, { score, feedback, recommendation, status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["interviews"] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboardData"] });
    },
  });

  return {
    interviews,
    isLoading,
    error,
    scheduleInterview: scheduleMutation.mutateAsync,
    isScheduling: scheduleMutation.isPending,
    evaluateInterview: evaluateMutation.mutateAsync,
    isEvaluating: evaluateMutation.isPending,
  };
}
