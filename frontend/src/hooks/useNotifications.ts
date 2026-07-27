// src/hooks/useNotifications.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationService } from "@/services/notificationService";
import { useRealtimeSubscription } from "./useRealtimeSubscription";

import { authService } from "@/services/authService";

export function useNotifications(userId?: string) {
  const queryClient = useQueryClient();

  const { data: currentUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => authService.getCurrentSessionProfile(),
    staleTime: 1000 * 60 * 5,
  });

  const activeUserId = userId || currentUser?.id;

  useRealtimeSubscription("notifications", ["notifications", activeUserId]);

  const {
    data: notifications = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["notifications", activeUserId],
    queryFn: () =>
      activeUserId ? notificationService.getNotifications(activeUserId) : Promise.resolve([]),
    enabled: !!activeUserId,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationService.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", userId] });
    },
  });

  return {
    notifications,
    isLoading,
    error,
    markAsRead: markReadMutation.mutateAsync,
    isMarking: markReadMutation.isPending,
  };
}
