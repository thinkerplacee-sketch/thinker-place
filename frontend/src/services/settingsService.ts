// src/services/settingsService.ts
import { supabase } from "@/lib/supabaseClient";
import { ApiError } from "@/utils/errors";
import { auditService } from "./auditService";

export const settingsService = {
  async getSettings<T>(key: string): Promise<T | null> {
    const { data, error } = await supabase
      .from("settings")
      .select("value")
      .eq("key", key)
      .maybeSingle();

    if (error) {
      throw new ApiError(error.message);
    }
    return (data?.value as T) || null;
  },

  async updateSettings<T>(key: string, value: T): Promise<void> {
    const { error } = await supabase
      .from("settings")
      .upsert({ key, value, updated_at: new Date().toISOString() });

    if (error) {
      throw new ApiError(error.message);
    }

    // Trigger Audit Log
    try {
      await auditService.logAction("Settings Update", { key, value });
    } catch (e) {
      console.warn("Audit Log warning:", e);
    }
  },
};
