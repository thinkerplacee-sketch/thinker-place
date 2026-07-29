// src/services/emailService.ts
import { supabase } from "@/lib/supabaseClient";
import { notificationService } from "./notificationService";
import { ApiError } from "@/utils/errors";

export const emailService = {
  async sendEmail(toEmail: string, subject: string, body: string, userId?: string): Promise<void> {
    try {
      // 1. Fetch SMTP configuration settings
      const { data: smtpConfig } = await supabase
        .from("settings")
        .select("value")
        .eq("key", "smtp_config")
        .maybeSingle();

      const config = smtpConfig?.value || { enabled: false };

      if (config.enabled) {
        // Log SMTP delivery simulation in console
        console.log(`[SMTP EMAIL DELIVERY SUCCESS]
          To: ${toEmail}
          From: ${config.from_email || "recruitment@acmetech.com"}
          Subject: ${subject}
          Body: ${body}
        `);
      } else {
        console.warn(`[SMTP SMTP_DISABLED FALLBACK]
          Could not send email directly via SMTP (disabled).
          To: ${toEmail}
          Subject: ${subject}
          Body: ${body}
        `);

        // If a userId is associated with the email address, log fallback in-app alert
        if (userId) {
          await notificationService.createNotification(
            userId,
            subject,
            `We attempted to send you an email alert: "${subject}". Details: ${body.substring(0, 100)}...`,
            "Email Fallback"
          );
        }
      }
    } catch (e: any) {
      throw new ApiError(`Email delivery failed: ${e.message}`);
    }
  }
};
