// src/services/calendarService.ts
import { supabase } from "@/lib/supabaseClient";
import { ApiError } from "@/utils/errors";

export interface CalendarEventData {
  id?: string;
  title: string;
  description?: string;
  start_at: string;
  end_at: string;
  user_id?: string;
  event_type?: string;
  interview_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export const calendarService = {
  async getEvents(userId: string): Promise<CalendarEventData[]> {
    const { data, error } = await supabase
      .from("calendar_events")
      .select("*")
      .eq("user_id", userId);

    if (error) {
      throw new ApiError(error.message);
    }
    return data as CalendarEventData[];
  },

  async createEvent(event: Omit<CalendarEventData, "id" | "created_at" | "updated_at">): Promise<CalendarEventData> {
    const { data, error } = await supabase
      .from("calendar_events")
      .insert([event])
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Could not save calendar event.");
    }
    return data as CalendarEventData;
  },

  async deleteEvent(id: string): Promise<void> {
    const { error } = await supabase
      .from("calendar_events")
      .delete()
      .eq("id", id);

    if (error) {
      throw new ApiError(error.message);
    }
  }
};
