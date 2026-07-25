import { supabase } from "@/lib/supabaseClient";
import { UserSessionProfile, authService } from "./authService";
import { ApiError } from "@/utils/errors";
import { extractTextFromFile } from "@/utils/fileParser";
import { extractResumeDetails } from "@/utils/resumeExtractor";
import { isPlaceholderMode, localDB } from "./localDatabase";

export const candidateProfileService = {
  async getProfile(userId: string): Promise<UserSessionProfile> {
    if (isPlaceholderMode()) {
      const profiles = localDB.getTable("thinker_place_profiles");
      let profile = profiles.find((p: any) => p.id === userId);

      if (!profile) {
        ["thinker_place_candidate_active_session", "thinker_place_active_session"].forEach((key) => {
          const sessionStr = localStorage.getItem(key);
          if (sessionStr && !profile) {
            try {
              const session = JSON.parse(sessionStr);
              if (session.id === userId) profile = session;
            } catch (_) {}
          }
        });
      }

      if (!profile) {
        return {
          id: userId,
          email: "candidate@example.com",
          name: "Candidate Profile",
          role: "candidate"
        };
      }

      return {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        role: profile.role || "candidate",
        avatar_url: profile.avatar_url || null,
        phone: profile.phone || null,
        linkedin: profile.linkedin || null,
        experience: profile.experience || null,
        current_role: profile.current_role || null,
        date_of_birth: profile.date_of_birth || null,
        location: profile.location || null,
        nationality: profile.nationality || null,
        current_title: profile.current_title || profile.current_role || null,
        current_company: profile.current_company || null,
        total_experience: profile.total_experience || profile.experience || null,
        notice_period: profile.notice_period || null,
        summary: profile.summary || null,
        experience_history: profile.experience_history || [],
        education_history: profile.education_history || [],
        skills_list: profile.skills_list || (typeof profile.skills === 'string' ? profile.skills.split(',') : (profile.skills || [])),
        languages_list: profile.languages_list || profile.languages || [],
        portfolio_url: profile.portfolio_url || null,
      };
    }

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error || !profile) {
      throw new ApiError("Could not retrieve profile.");
    }

    return {
      id: profile.id,
      email: profile.email,
      name: profile.name,
      role: profile.role,
      avatar_url: profile.avatar_url,
      phone: profile.phone,
      linkedin: profile.linkedin_url || profile.linkedin,
      experience: profile.experience,
      current_role: profile.current_role,
      date_of_birth: profile.date_of_birth,
      location: profile.location,
      nationality: profile.nationality,
      current_title: profile.current_title,
      current_company: profile.current_company,
      total_experience: profile.total_experience,
      notice_period: profile.notice_period,
      summary: profile.summary,
      experience_history: profile.experience,
      education_history: profile.education,
      skills_list: profile.skills,
      languages_list: profile.languages,
      portfolio_url: profile.portfolio_url,
    };
  },

  async updateProfile(userId: string, updates: Partial<UserSessionProfile>): Promise<UserSessionProfile> {
    if (isPlaceholderMode()) {
      const profiles = localDB.getTable("thinker_place_profiles");
      const index = profiles.findIndex((p: any) => p.id === userId);

      if (index !== -1) {
        profiles[index] = { ...profiles[index], ...updates };
      } else {
        profiles.push({ id: userId, ...updates });
      }
      localDB.saveTable("thinker_place_profiles", profiles);

      ["thinker_place_candidate_active_session", "thinker_place_active_session"].forEach((key) => {
        const sessionStr = localStorage.getItem(key);
        if (sessionStr) {
          try {
            const session = JSON.parse(sessionStr);
            if (session.id === userId) {
              localStorage.setItem(key, JSON.stringify({ ...session, ...updates }));
            }
          } catch (_) {}
        }
      });

      return await this.getProfile(userId);
    }

    // Map UserSessionProfile fields back to database columns
    const dbUpdates: any = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.phone !== undefined) dbUpdates.phone = updates.phone;
    if (updates.date_of_birth !== undefined) dbUpdates.date_of_birth = updates.date_of_birth;
    if (updates.location !== undefined) dbUpdates.location = updates.location;
    if (updates.nationality !== undefined) dbUpdates.nationality = updates.nationality;
    if (updates.current_title !== undefined) dbUpdates.current_title = updates.current_title;
    if (updates.current_company !== undefined) dbUpdates.current_company = updates.current_company;
    if (updates.total_experience !== undefined) dbUpdates.total_experience = updates.total_experience;
    if (updates.notice_period !== undefined) dbUpdates.notice_period = updates.notice_period;
    if (updates.summary !== undefined) dbUpdates.summary = updates.summary;
    if (updates.experience_history !== undefined) dbUpdates.experience = updates.experience_history;
    if (updates.education_history !== undefined) dbUpdates.education = updates.education_history;
    if (updates.skills_list !== undefined) dbUpdates.skills = updates.skills_list;
    if (updates.languages_list !== undefined) dbUpdates.languages = updates.languages_list;
    if (updates.linkedin !== undefined) dbUpdates.linkedin_url = updates.linkedin;
    if (updates.portfolio_url !== undefined) dbUpdates.portfolio_url = updates.portfolio_url;

    console.log("Sending dbUpdates to Supabase:", dbUpdates);

    const { error, data } = await supabase
      .from("profiles")
      .update(dbUpdates)
      .eq("id", userId)
      .select();
    console.log("Supabase update result:", { error, data });

    if (error) {
      throw new ApiError("Failed to update profile: " + error.message);
    }

    return await this.getProfile(userId);
  },

  async parseResumeAndPopulate(userId: string, file: File): Promise<UserSessionProfile> {
    try {
      const text = await extractTextFromFile(file);
      const details = await extractResumeDetails(text);

      const skillsList = details.skills
        ? details.skills.split(",").map((s) => s.trim()).filter(Boolean)
        : [];

      const expHistory: any[] = [];
      if (details.currentRole || details.currentCompany) {
        expHistory.push({
          role: details.currentRole || "Professional Role",
          org: details.currentCompany || "Company",
          period: details.experienceLevel || "Present"
        });
      }

      const eduHistory: any[] = [];
      if (details.degree || details.university || details.education) {
        eduHistory.push({
          degree: details.degree || details.education || "Degree",
          institution: details.university || "Institution",
          year: "Completed"
        });
      }

      const parsedUpdates: Partial<UserSessionProfile> = {};

      if (details.name) parsedUpdates.name = details.name;
      if (details.phone) parsedUpdates.phone = details.phone;
      if (details.city) parsedUpdates.location = details.city;
      if (details.currentRole) parsedUpdates.current_title = details.currentRole;
      if (details.currentCompany) parsedUpdates.current_company = details.currentCompany;
      if (details.experienceLevel) parsedUpdates.total_experience = details.experienceLevel;
      if (skillsList.length > 0) parsedUpdates.skills_list = skillsList;
      if (expHistory.length > 0) parsedUpdates.experience_history = expHistory;
      if (eduHistory.length > 0) parsedUpdates.education_history = eduHistory;

      if (details.name || details.currentRole) {
        parsedUpdates.summary = `Candidate summary extracted from resume (${file.name}). Role: ${details.currentRole || "N/A"}, Experience: ${details.experienceLevel || "N/A"}.`;
      }

      // Save real parsed data to profile
      const updatedProfile = await this.updateProfile(userId, parsedUpdates);
      
      // Update local session
      ["thinker_place_active_session", "thinker_place_candidate_active_session"].forEach((key) => {
        const sessionStr = localStorage.getItem(key);
        if (sessionStr) {
          try {
            const currentSession = JSON.parse(sessionStr);
            const newSession = { ...currentSession, ...updatedProfile };
            localStorage.setItem(key, JSON.stringify(newSession));
          } catch (_) {}
        }
      });

      return updatedProfile;
    } catch (e: any) {
      console.error("Resume parsing error during profile populate:", e);
      throw new ApiError(e.message || "Could not parse details from resume file.");
    }
  },

  async parseMockResumeAndPopulate(userId: string, file: File): Promise<UserSessionProfile> {
    return this.parseResumeAndPopulate(userId, file);
  }
};
