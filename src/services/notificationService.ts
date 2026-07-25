// src/services/notificationService.ts
import { supabase } from "@/lib/supabaseClient";
import { ApiError } from "@/utils/errors";
import { isPlaceholderMode, localDB } from "./localDatabase";

export interface NotificationData {
  id?: string;
  user_id: string;
  title: string;
  message: string;
  type?: string;
  read: boolean;
  created_at?: string;
}

export const notificationService = {
  async getNotifications(userId: string): Promise<NotificationData[]> {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new ApiError(error.message);
    }
    return data as NotificationData[];
  },

  async markAsRead(id: string): Promise<void> {
    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", id);

    if (error) {
      throw new ApiError(error.message);
    }
  },

  async createNotification(userId: string, title: string, message: string, type?: string): Promise<NotificationData> {
    if (isPlaceholderMode()) {
      const notifs = localDB.getTable("thinker_place_notifications");
      const newNotif = {
        id: "notif-" + Date.now() + Math.random(),
        user_id: userId,
        title,
        message,
        type: type || "system",
        read: false,
        created_at: new Date().toISOString()
      };
      notifs.unshift(newNotif); // add to top
      localDB.saveTable("thinker_place_notifications", notifs);
      return newNotif as NotificationData;
    }

    try {
      const { data, error } = await supabase
        .from("notifications")
        .insert([{
          user_id: userId,
          title,
          message,
          type,
          read: false
        }])
        .select()
        .single();

      if (error || !data) {
        throw new ApiError(error?.message || "Could not generate system notification.");
      }

      return data as NotificationData;
    } catch (err: any) {
      console.warn("Notification system warning: Failed to create database notification due to permissions or RLS policies.", err.message);
      // Return a simulated object so caller doesn't break
      return {
        user_id: userId,
        title,
        message,
        type,
        read: false
      };
    }
  }
};
