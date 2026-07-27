// src/hooks/useCandidates.ts
import { useQuery } from "@tanstack/react-query";
import { candidateService } from "@/services/candidateService";

export function useCandidates(filters?: { search?: string }) {
  const {
    data: candidates = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["candidates", filters],
    queryFn: () => candidateService.getCandidates(filters),
  });

  return {
    candidates,
    isLoading,
    error,
  };
}
