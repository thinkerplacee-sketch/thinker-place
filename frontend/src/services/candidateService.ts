// src/services/candidateService.ts
import { supabase } from "@/lib/supabaseClient";
import { ApiError } from "@/utils/errors";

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
    let query = supabase
      .from("profiles")
      .select("*")
      .eq("role", "candidate")
      .neq("email", "thinkerplacee@gmail.com");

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
    const { data, error } = await supabase.from("profiles").select("*").eq("id", id).single();

    if (error || !data) {
      throw new ApiError(error?.message || "Candidate profile not found.");
    }
    return data as CandidateProfile;
  },

  async updateCandidateProfile(
    id: string,
    updates: Partial<Omit<CandidateProfile, "id" | "email" | "role" | "created_at">>,
  ): Promise<CandidateProfile> {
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
  },
};
