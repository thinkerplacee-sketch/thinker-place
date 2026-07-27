// src/hooks/useCalendar.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { calendarService, CalendarEventData } from "@/services/calendarService";

export function useCalendar(userId?: string) {
  const queryClient = useQueryClient();

  const {
    data: events = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["calendarEvents", userId],
    queryFn: () => (userId ? calendarService.getEvents(userId) : Promise.resolve([])),
    enabled: !!userId,
  });

  const createEventMutation = useMutation({
    mutationFn: (event: Omit<CalendarEventData, "id" | "created_at" | "updated_at">) =>
      calendarService.createEvent(event),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendarEvents", userId] });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: (id: string) => calendarService.deleteEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendarEvents", userId] });
    },
  });

  return {
    events,
    isLoading,
    error,
    createEvent: createEventMutation.mutateAsync,
    isCreating: createEventMutation.isPending,
    deleteEvent: deleteEventMutation.mutateAsync,
    isDeleting: deleteEventMutation.isPending,
  };
}
