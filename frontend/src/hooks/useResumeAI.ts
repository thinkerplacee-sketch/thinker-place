// src/hooks/useResumeAI.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { resumeAIService } from "@/services/resumeAIService";

export function useResumeAI(resumeId?: string, jobId?: string) {
  const queryClient = useQueryClient();

  const {
    data: analysis = null,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["resumeAIAnalysis", resumeId],
    queryFn: () =>
      resumeId ? resumeAIService.getAnalysisByResumeId(resumeId) : Promise.resolve(null),
    enabled: !!resumeId,
  });

  const analyzeMutation = useMutation({
    mutationFn: () => {
      if (!resumeId || !jobId)
        throw new Error("Resume ID and Job ID are required for AI analysis.");
      return resumeAIService.analyzeResume(resumeId, jobId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resumeAIAnalysis", resumeId] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboardData"] });
    },
  });

  return {
    analysis,
    isLoading,
    error,
    analyzeResume: analyzeMutation.mutateAsync,
    isAnalyzing: analyzeMutation.isPending,
    analyzeError: analyzeMutation.error,
  };
}
