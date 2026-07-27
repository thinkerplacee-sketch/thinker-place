// src/services/offerService.ts
import { supabase } from "@/lib/supabaseClient";
import { OfferStatusType } from "@/constants";
import { ApiError } from "@/utils/errors";
import { auditService } from "./auditService";

export interface OfferLetterData {
  id?: string;
  application_id: string;
  salary: string;
  start_date: string;
  file_path?: string | null;
  status: OfferStatusType;
  digital_signature?: string | null;
  created_at?: string;
  updated_at?: string;
}

export const offerService = {
  async getOffers(): Promise<OfferLetterData[]> {
    const { data, error } = await supabase.from("offer_letters").select("*");

    if (error) {
      throw new ApiError(error.message);
    }
    return data as OfferLetterData[];
  },

  async getOfferById(id: string): Promise<OfferLetterData> {
    const { data, error } = await supabase.from("offer_letters").select("*").eq("id", id).single();

    if (error || !data) {
      throw new ApiError(error?.message || "Offer letter record not found.");
    }
    return data as OfferLetterData;
  },

  async getOfferByApplicationId(applicationId: string): Promise<OfferLetterData | null> {
    const { data, error } = await supabase
      .from("offer_letters")
      .select("*")
      .eq("application_id", applicationId)
      .maybeSingle();

    if (error) {
      throw new ApiError(error.message);
    }
    return data as OfferLetterData | null;
  },

  async createOffer(
    offer: Omit<OfferLetterData, "id" | "created_at" | "updated_at">,
  ): Promise<OfferLetterData> {
    const { data, error } = await supabase.from("offer_letters").insert([offer]).select().single();

    if (error || !data) {
      throw new ApiError(error?.message || "Could not generate offer letter.");
    }

    // Workflow Automation: auto progress application to 'Offer' status
    const { error: appError } = await supabase
      .from("applications")
      .update({ status: "Offer" })
      .eq("id", offer.application_id);

    if (appError) {
      console.warn(
        "Workflow automation warning: Could not auto-progress application after offer generation.",
        appError.message,
      );
    }

    // Trigger Audit Log
    try {
      await auditService.logAction("Offer Generation", {
        offerId: data.id,
        applicationId: offer.application_id,
        salary: offer.salary,
        startDate: offer.start_date,
      });
    } catch (e) {
      console.warn("Audit log error:", e);
    }

    return data as OfferLetterData;
  },

  async signOffer(id: string, digitalSignature: string): Promise<OfferLetterData> {
    if (!digitalSignature.trim()) {
      throw new ApiError("A valid digital signature string is required to accept the offer.");
    }

    const { data, error } = await supabase
      .from("offer_letters")
      .update({
        digital_signature: digitalSignature,
        status: "Accepted",
      })
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Could not sign offer letter.");
    }

    // Workflow Automation: auto progress application status to 'Hired'
    const { error: appError } = await supabase
      .from("applications")
      .update({ status: "Hired" })
      .eq("id", data.application_id);

    if (appError) {
      console.warn(
        "Workflow automation warning: Could not auto-progress application status to Hired.",
        appError.message,
      );
    }

    // Trigger Audit Log
    try {
      await auditService.logAction("Offer Acceptance", {
        offerId: id,
        applicationId: data.application_id,
        digitalSignature,
      });
    } catch (e) {
      console.warn("Audit log error:", e);
    }

    return data as OfferLetterData;
  },

  async rejectOffer(id: string): Promise<OfferLetterData> {
    const { data, error } = await supabase
      .from("offer_letters")
      .update({ status: "Rejected" })
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Could not update offer status.");
    }

    // Workflow Automation: auto progress application status to 'Rejected'
    const { error: appError } = await supabase
      .from("applications")
      .update({ status: "Rejected" })
      .eq("id", data.application_id);

    if (appError) {
      console.warn(
        "Workflow automation warning: Could not auto-progress application status to Rejected.",
        appError.message,
      );
    }

    // Trigger Audit Log
    try {
      await auditService.logAction("Offer Rejection", {
        offerId: id,
        applicationId: data.application_id,
      });
    } catch (e) {
      console.warn("Audit log error:", e);
    }

    return data as OfferLetterData;
  },
};
