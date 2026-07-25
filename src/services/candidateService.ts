// src/services/candidateService.ts
import { supabase } from "@/lib/supabaseClient";
import { ApiError } from "@/utils/errors";
import { isPlaceholderMode, localDB } from "./localDatabase";

export interface CandidateProfile {
  id: string;
  email: string;
  name: string | null;
  role: "admin" | "candidate";
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export const candidateService = {
  async getCandidates(filters?: { search?: string }): Promise<CandidateProfile[]> {
    if (isPlaceholderMode()) {
      let list = localDB.getTable("thinker_place_profiles").filter((p) => p.role === "candidate");
      if (filters?.search) {
        const queryStr = filters.search.toLowerCase();
        list = list.filter((p) => p.name?.toLowerCase().includes(queryStr));
      }
      return list;
    }

    let query = supabase
      .from("profiles")
      .select("*")
      .eq("role", "candidate");

    if (filters?.search) {
      query = query.ilike("name", `%${filters.search}%`);
    }

    const { data, error } = await query.order("created_at", { ascending: false });
    if (error) {
      throw new ApiError(error.message);
    }
    return data as CandidateProfile[];
  },

  async getCandidateById(id: string): Promise<CandidateProfile> {
    if (isPlaceholderMode()) {
      const list = localDB.getTable("thinker_place_profiles");
      const profile = list.find((p) => p.id === id);
      if (!profile) throw new ApiError("Candidate profile not found.");
      return profile;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Candidate profile not found.");
    }
    return data as CandidateProfile;
  },

  async updateCandidateProfile(id: string, updates: Partial<Omit<CandidateProfile, "id" | "email" | "role" | "created_at">>): Promise<CandidateProfile> {
    if (isPlaceholderMode()) {
      const list = localDB.getTable("thinker_place_profiles");
      const index = list.findIndex((p) => p.id === id);
      if (index === -1) throw new ApiError("Candidate profile not found.");

      const updated = {
        ...list[index],
        ...updates,
        updated_at: new Date().toISOString(),
      };
      list[index] = updated;
      localDB.saveTable("thinker_place_profiles", list);
      return updated;
    }

    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(error?.message || "Could not update profile details.");
    }
    return data as CandidateProfile;
  }
};
