// src/services/offerService.ts
import { supabase } from "@/lib/supabaseClient";
import { OfferStatusType } from "@/constants";
import { ApiError } from "@/utils/errors";
import { auditService } from "./auditService";

import { isPlaceholderMode, localDB } from "./localDatabase";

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
    if (isPlaceholderMode()) {
      return localDB.getTable("thinker_place_offers");
    }
    const { data, error } = await supabase
      .from("offer_letters")
      .select("*");

    if (error) {
      throw new ApiError(error.message);
    }
    return data as OfferLetterData[];
  },

  async getOfferById(id: string): Promise<OfferLetterData> {
    if (isPlaceholderMode()) {
      const list = localDB.getTable("thinker_place_offers");
      const item = list.find(o => o.id === id);
      if (!item) throw new ApiError("Offer letter record not found.");
      return item;
    }

    const { data, error } = await supabase
      .from("offer_letters")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Offer letter record not found.");
    }
    return data as OfferLetterData;
  },

  async getOfferByApplicationId(applicationId: string): Promise<OfferLetterData | null> {
    if (isPlaceholderMode()) {
      const list = localDB.getTable("thinker_place_offers");
      const item = list.find(o => o.application_id === applicationId);
      return item || null;
    }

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

  async createOffer(offer: Omit<OfferLetterData, "id" | "created_at" | "updated_at">): Promise<OfferLetterData> {
    if (isPlaceholderMode()) {
      const list = localDB.getTable("thinker_place_offers");
      const newOffer = {
        ...offer,
        id: "off-" + Date.now().toString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      list.push(newOffer);
      localDB.saveTable("thinker_place_offers", list);

      // Workflow Automation: auto progress application to 'Offer' status in localDB
      const apps = localDB.getTable("thinker_place_applications");
      const appIndex = apps.findIndex(a => a.id === offer.application_id);
      if (appIndex !== -1) {
        apps[appIndex].status = "Offer";
        localDB.saveTable("thinker_place_applications", apps);
      }
      return newOffer;
    }

    const { data, error } = await supabase
      .from("offer_letters")
      .insert([offer])
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Could not generate offer letter.");
    }

    // Workflow Automation: auto progress application to 'Offer' status
    const { error: appError } = await supabase
      .from("applications")
      .update({ status: "Offer" })
      .eq("id", offer.application_id);

    if (appError) {
      console.warn("Workflow automation warning: Could not auto-progress application after offer generation.", appError.message);
    }

    // Trigger Audit Log
    await auditService.logAction("Offer Generation", {
      offerId: data.id,
      applicationId: offer.application_id,
      salary: offer.salary,
      startDate: offer.start_date
    });

    return data as OfferLetterData;
  },

  async signOffer(id: string, digitalSignature: string): Promise<OfferLetterData> {
    if (!digitalSignature.trim()) {
      throw new ApiError("A valid digital signature string is required to accept the offer.");
    }

    if (isPlaceholderMode()) {
      const list = localDB.getTable("thinker_place_offers");
      const index = list.findIndex(o => o.id === id);
      if (index === -1) throw new ApiError("Offer not found.");
      list[index].status = "Accepted";
      list[index].digital_signature = digitalSignature;
      list[index].updated_at = new Date().toISOString();
      localDB.saveTable("thinker_place_offers", list);

      // Auto progress application to Hired in localDB
      const apps = localDB.getTable("thinker_place_applications");
      const appIndex = apps.findIndex(a => a.id === list[index].application_id);
      if (appIndex !== -1) {
        apps[appIndex].status = "Hired";
        localDB.saveTable("thinker_place_applications", apps);
      }
      return list[index];
    }

    const { data, error } = await supabase
      .from("offer_letters")
      .update({
        digital_signature: digitalSignature,
        status: "Accepted"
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
      console.warn("Workflow automation warning: Could not auto-progress application status to Hired.", appError.message);
    }

    // Trigger Audit Log
    await auditService.logAction("Offer Acceptance", {
      offerId: id,
      applicationId: data.application_id,
      digitalSignature
    });

    return data as OfferLetterData;
  },

  async rejectOffer(id: string): Promise<OfferLetterData> {
    if (isPlaceholderMode()) {
      const list = localDB.getTable("thinker_place_offers");
      const index = list.findIndex(o => o.id === id);
      if (index === -1) throw new ApiError("Offer not found.");
      list[index].status = "Rejected";
      list[index].updated_at = new Date().toISOString();
      localDB.saveTable("thinker_place_offers", list);

      // Auto progress application to Rejected in localDB
      const apps = localDB.getTable("thinker_place_applications");
      const appIndex = apps.findIndex(a => a.id === list[index].application_id);
      if (appIndex !== -1) {
        apps[appIndex].status = "Rejected";
        localDB.saveTable("thinker_place_applications", apps);
      }
      return list[index];
    }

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
      console.warn("Workflow automation warning: Could not auto-progress application status to Rejected.", appError.message);
    }

    // Trigger Audit Log
    await auditService.logAction("Offer Rejection", {
      offerId: id,
      applicationId: data.application_id
    });

    return data as OfferLetterData;
  }
};
