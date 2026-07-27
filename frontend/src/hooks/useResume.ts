// src/hooks/useResume.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { resumeService } from "@/services/resumeService";

export function useResume(applicationId?: string) {
  const queryClient = useQueryClient();

  const {
    data: resume = null,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["resume", applicationId],
    queryFn: () =>
      applicationId ? resumeService.getResumeByApplicationId(applicationId) : Promise.resolve(null),
    enabled: !!applicationId,
  });

  const uploadMutation = useMutation({
    mutationFn: ({ file }: { file: File }) => {
      if (!applicationId) throw new Error("Application ID is required to upload a resume.");
      return resumeService.uploadResume(applicationId, file);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resume", applicationId] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => {
      if (!applicationId) throw new Error("Application ID is required.");
      return resumeService.deleteResume(applicationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resume", applicationId] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
    },
  });

  return {
    resume,
    isLoading,
    error,
    uploadResume: uploadMutation.mutateAsync,
    isUploading: uploadMutation.isPending,
    uploadError: uploadMutation.error,
    deleteResume: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
