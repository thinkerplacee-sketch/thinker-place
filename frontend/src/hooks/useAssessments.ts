// src/hooks/useAssessments.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { assessmentService } from "@/services/assessmentService";

export function useAssessments(jobId?: string) {
  const queryClient = useQueryClient();

  const {
    data: assessments = [],
    isLoading: loadingAssessments,
    error: assessmentsError,
  } = useQuery({
    queryKey: ["assessments", jobId],
    queryFn: () => (jobId ? assessmentService.getAssessmentsByJob(jobId) : Promise.resolve([])),
    enabled: !!jobId,
  });

  const startAssessmentMutation = useMutation({
    mutationFn: ({
      assessmentId,
      applicationId,
    }: {
      assessmentId: string;
      applicationId: string;
    }) => assessmentService.createSubmission(assessmentId, applicationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
    },
  });

  const submitAnswersMutation = useMutation({
    mutationFn: ({
      submissionId,
      answers,
    }: {
      submissionId: string;
      answers: Record<string, string>;
    }) => assessmentService.submitAnswers(submissionId, answers),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboardData"] });
    },
  });

  return {
    assessments,
    loadingAssessments,
    assessmentsError,
    startAssessment: startAssessmentMutation.mutateAsync,
    isStarting: startAssessmentMutation.isPending,
    submitAnswers: submitAnswersMutation.mutateAsync,
    isSubmitting: submitAnswersMutation.isPending,
    submitError: submitAnswersMutation.error,
  };
}

export function useAssessmentQuestions(assessmentId?: string) {
  const {
    data: questions = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["assessmentQuestions", assessmentId],
    queryFn: () =>
      assessmentId ? assessmentService.getQuestions(assessmentId) : Promise.resolve([]),
    enabled: !!assessmentId,
  });

  return {
    questions,
    isLoading,
    error,
  };
}
