// src/services/auditService.ts
import { supabase } from "@/lib/supabaseClient";
import { ApiError } from "@/utils/errors";

export interface AuditLogData {
  id?: string;
  user_id: string | null;
  action: string;
  details?: any;
  ip_address?: string;
  browser?: string;
  device?: string;
  created_at?: string;
}

export const auditService = {
  async getLogs(): Promise<AuditLogData[]> {
    const { data, error } = await supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new ApiError(error.message);
    }
    return data as AuditLogData[];
  },

  async logAction(action: string, details?: any): Promise<void> {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const userId = session?.user?.id || null;

      let browser = "Server Side";
      let device = "Desktop";
      const ipAddress = "127.0.0.1";

      if (typeof window !== "undefined") {
        const ua = window.navigator.userAgent;
        browser = ua.includes("Chrome")
          ? "Chrome"
          : ua.includes("Firefox")
            ? "Firefox"
            : ua.includes("Safari")
              ? "Safari"
              : "Other Browser";
        device = ua.includes("Mobi") ? "Mobile" : "Desktop";
      }

      await supabase.from("audit_logs").insert([
        {
          user_id: userId,
          action,
          details,
          ip_address: ipAddress,
          browser,
          device,
        },
      ]);
    } catch (e) {
      console.warn("Audit logger warning: Failed to record audit action in DB.", e);
    }
  },
};
