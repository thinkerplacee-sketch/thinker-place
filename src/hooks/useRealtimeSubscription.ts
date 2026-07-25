// src/hooks/useRealtimeSubscription.ts
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase, supabaseUrl } from "@/lib/supabaseClient";

export function useRealtimeSubscription(table: string, queryKey: any[]) {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Check if Supabase keys are placeholders
    const isConfigured = !supabaseUrl.includes("placeholder");
    if (!isConfigured) return;

    const channelId = `realtime-changes-${table}-${Math.random().toString(36).substring(2, 9)}`;
    const channel = supabase
      .channel(channelId)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        () => {
          // Invalidate cache key to trigger clean re-fetch of database
          queryClient.invalidateQueries({ queryKey });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, queryKey, queryClient]);
}
export default useRealtimeSubscription;
