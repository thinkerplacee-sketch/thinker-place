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
    if (isPlaceholderMode()) {
      const notifs = localDB.getTable("thinker_place_notifications") || [];
      return notifs.map((n: any) => ({
        ...n,
        message: n.message || n.content || "",
        content: n.content || n.message || "",
        user_id: n.user_id || n.profile_id || userId,
        profile_id: n.profile_id || n.user_id || userId,
      })).filter((n: any) => n.user_id === userId || n.profile_id === userId || (userId === "admin-user-id" || userId?.includes("admin")) && (n.profile_id === "admin-user-id" || n.user_id === "admin-user-id" || !n.user_id && !n.profile_id));
    }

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
    if (isPlaceholderMode()) {
      const notifs = localDB.getTable("thinker_place_notifications") || [];
      const index = notifs.findIndex((n: any) => n.id === id);
      if (index !== -1) {
        notifs[index].read = true;
        localDB.saveTable("thinker_place_notifications", notifs);
      }
      return;
    }

    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", id);

    if (error) {
      throw new ApiError(error.message);
    }
  },

  async markAllAsRead(userId: string): Promise<void> {
    if (isPlaceholderMode()) {
      const notifs = localDB.getTable("thinker_place_notifications") || [];
      notifs.forEach((n: any) => {
        if (n.user_id === userId || n.profile_id === userId || (userId === "admin-user-id" || userId?.includes("admin")) && (n.profile_id === "admin-user-id" || n.user_id === "admin-user-id" || !n.user_id && !n.profile_id)) {
          n.read = true;
        }
      });
      localDB.saveTable("thinker_place_notifications", notifs);
      return;
    }

    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", userId);

    if (error) {
      throw new ApiError(error.message);
    }
  },

  async deleteNotification(id: string): Promise<void> {
    if (isPlaceholderMode()) {
      let notifs = localDB.getTable("thinker_place_notifications") || [];
      notifs = notifs.filter((n: any) => n.id !== id);
      localDB.saveTable("thinker_place_notifications", notifs);
      return;
    }

    const { error } = await supabase
      .from("notifications")
      .delete()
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
