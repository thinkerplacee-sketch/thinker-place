// src/services/settingsService.ts
import { supabase } from "@/lib/supabaseClient";
import { ApiError } from "@/utils/errors";
import { auditService } from "./auditService";
import { isPlaceholderMode, localDB } from "./localDatabase";

export const settingsService = {
  async getSettings<T>(key: string): Promise<T | null> {
    if (isPlaceholderMode()) {
      if (key === "system_settings") {
        return localDB.getSingle("thinker_place_settings") as T | null;
      }
      return localDB.getSingle("thinker_place_settings_" + key) as T | null;
    }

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
    if (isPlaceholderMode()) {
      if (key === "system_settings") {
        localDB.saveSingle("thinker_place_settings", value);
      } else {
        localDB.saveSingle("thinker_place_settings_" + key, value);
      }
      await auditService.logAction("Settings Update", { key, value });
      return;
    }

    const { error } = await supabase
      .from("settings")
      .upsert({ key, value, updated_at: new Date().toISOString() });

    if (error) {
      throw new ApiError(error.message);
    }

    // Trigger Audit Log
    await auditService.logAction("Settings Update", { key, value });
  }
};
