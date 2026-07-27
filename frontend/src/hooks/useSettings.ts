// src/hooks/useSettings.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { settingsService } from "@/services/settingsService";

export function useSettings<T>(key: string = "system_settings", defaultValue?: T) {
  const queryClient = useQueryClient();

  const {
    data: settings = defaultValue,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["settings", key],
    queryFn: async () => {
      const data = await settingsService.getSettings<T>(key);
      return data !== null ? data : defaultValue;
    },
  });

  const updateMutation = useMutation({
    mutationFn: (value: T) => settingsService.updateSettings<T>(key, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", key] });
    },
  });

  return {
    settings,
    isLoading,
    error,
    updateSettings: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
  };
}
