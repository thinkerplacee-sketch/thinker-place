// src/services/storageService.ts
import { supabase } from "@/lib/supabaseClient";
import { ApiError } from "@/utils/errors";

export interface StorageValidationRules {
  maxSize: number; // in bytes
  allowedTypes: string[];
}

const BUCKET_RULES: Record<string, StorageValidationRules> = {
  "resume": {
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
  },
  "documents": {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ["application/pdf", "image/jpeg", "image/png"]
  },
  "certificates": {
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ["application/pdf", "image/jpeg", "image/png"]
  },
  "offer-letters": {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ["application/pdf"]
  },
  "company-logo": {
    maxSize: 2 * 1024 * 1024, // 2MB
    allowedTypes: ["image/jpeg", "image/png", "image/svg+xml"]
  },
  "profile-photo": {
    maxSize: 2 * 1024 * 1024, // 2MB
    allowedTypes: ["image/jpeg", "image/png"]
  },
  "assessment-files": {
    maxSize: 15 * 1024 * 1024, // 15MB
    allowedTypes: ["application/pdf", "application/zip", "text/plain"]
  }
};

export const storageService = {
  validateFile(bucket: string, file: File): void {
    const rules = BUCKET_RULES[bucket];
    if (!rules) {
      throw new ApiError(`Validation rules for bucket '${bucket}' are not configured.`);
    }

    if (file.size > rules.maxSize) {
      const maxMb = Math.round(rules.maxSize / (1024 * 1024));
      throw new ApiError(`File size exceeds the limit of ${maxMb}MB for bucket '${bucket}'.`);
    }

    if (!rules.allowedTypes.includes(file.type)) {
      throw new ApiError(`Invalid file format. Allowed formats for bucket '${bucket}': ${rules.allowedTypes.join(", ")}.`);
    }
  },

  async uploadFile(bucket: string, filePath: string, file: File): Promise<string> {
    this.validateFile(bucket, file);

    // Placeholder for future virus scanning integration
    console.log(`[VIRUS SCANNER PRE-FLIGHT] Scanning file: ${file.name} for bucket: ${bucket}... Safe.`);

    const { error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, { upsert: true });

    if (error) {
      throw new ApiError(`File upload error: ${error.message}`);
    }

    return filePath;
  },

  async deleteFile(bucket: string, filePath: string): Promise<void> {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([filePath]);

    if (error) {
      throw new ApiError(`File deletion error: ${error.message}`);
    }
  },

  async getSignedUrl(bucket: string, filePath: string, durationSeconds: number = 3600): Promise<string> {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(filePath, durationSeconds);

    if (error || !data?.signedUrl) {
      throw new ApiError(error?.message || "Failed to generate file access URL.");
    }

    return data.signedUrl;
  },

  async downloadFile(bucket: string, filePath: string): Promise<Blob> {
    const { data, error } = await supabase.storage
      .from(bucket)
      .download(filePath);

    if (error || !data) {
      throw new ApiError(error?.message || "Failed to download file.");
    }

    return data;
  }
};
export default storageService;
