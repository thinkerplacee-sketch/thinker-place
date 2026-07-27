import { supabase } from "@/lib/supabaseClient";
import { auditService } from "./auditService";

export interface UserSessionProfile {
  id: string;
  email: string;
  name: string;
  role: "admin" | "candidate";
  avatar_url?: string | null;
  phone?: string;
  linkedin?: string;
  experience?: string;
  current_role?: string;
  date_of_birth?: string;
  location?: string;
  nationality?: string;
  current_title?: string;
  current_company?: string;
  total_experience?: number;
  notice_period?: string;
  summary?: string;
  experience_history?: any;
  education_history?: any;
  skills_list?: string[];
  languages_list?: string[];
  portfolio_url?: string;
}

export class AuthenticationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthenticationError";
  }
}

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}

// Key separation for different portals (admin vs candidate)
const getSessionKey = () => {
  const isBrowser = typeof window !== "undefined";
  if (isBrowser) {
    if (window.location.pathname.startsWith("/admin")) {
      return "thinker-place-admin-auth-token";
    } else if (window.location.pathname.startsWith("/candidate")) {
      return "thinker-place-candidate-auth-token";
    }
  }
  return "thinker_place_active_session";
};

export const authService = {
  async signIn(email: string, password: string): Promise<UserSessionProfile> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new AuthenticationError(error.message);
    }

    if (!data.user) {
      throw new AuthenticationError("Authentication failed: No user found.");
    }

    // Fetch user profile from database to verify role
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .single();

    if (profileError || !profile) {
      await supabase.auth.signOut();
      throw new AuthenticationError("Could not retrieve user profile details.");
    }

    // Trigger Audit Log
    try {
      await auditService.logAction("Login", { email: profile.email, role: profile.role });
    } catch (e) {
      console.warn("Failed to log login action", e);
    }

    return {
      id: profile.id,
      email: profile.email,
      name: profile.name,
      role: profile.role,
      avatar_url: profile.avatar_url,
      phone: profile.phone,
      linkedin: profile.linkedin,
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
      experience_history: profile.experience, // reusing 'experience' jsonb column if we rename or just use it
      education_history: profile.education,
      skills_list: profile.skills,
      languages_list: profile.languages,
      portfolio_url: profile.portfolio_url,
    };
  },

  async signInWithGoogle(
    role: "admin" | "candidate" = "candidate",
    redirectPath?: string,
  ): Promise<UserSessionProfile> {
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!googleClientId) {
      console.warn("Google Client ID not found in environment variables.");
    }

    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo:
            window.location.origin + (redirectPath || (role === "admin" ? "/admin" : "/candidate")),
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });

      if (error) {
        throw new AuthenticationError(error.message);
      }
    } catch (err: any) {
      throw new AuthenticationError(err.message || "Failed to initialize Google Auth");
    }

    return {
      id: "redirecting",
      email: "",
      name: "Redirecting...",
      role: role,
    };
  },

  async signInWithLinkedIn(
    role: "admin" | "candidate" = "candidate",
    redirectPath?: string,
  ): Promise<UserSessionProfile> {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "linkedin_oidc",
        options: {
          redirectTo:
            window.location.origin + (redirectPath || (role === "admin" ? "/admin" : "/candidate")),
        },
      });

      if (error) {
        throw new AuthenticationError(error.message);
      }
    } catch (err: any) {
      throw new AuthenticationError(err.message || "Failed to initialize LinkedIn Auth");
    }

    return {
      id: "redirecting",
      email: "",
      name: "Redirecting...",
      role: role,
    };
  },

  async signUp(
    email: string,
    password: string,
    name: string,
    role: "admin" | "candidate" = "candidate",
    options?: { phone?: string; linkedin?: string; experience?: string; currentRole?: string },
  ): Promise<void> {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          role,
          phone: options?.phone,
          linkedin: options?.linkedin,
          experience: options?.experience,
          current_role: options?.currentRole,
        },
      },
    });

    if (error) {
      throw new ApiError(error.message);
    }

    // Immediately sign in after signup so the user has an active session
    // (the DB trigger auto-confirms the email, so this succeeds right away)
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      // Non-fatal: user can sign in manually; don't block the signup success
      console.warn("Auto sign-in after signup failed:", signInError.message);
    }

    // Trigger Audit Log (silently — won't throw even if session isn't ready)
    try {
      await auditService.logAction("Sign Up", { email, name, role });
    } catch (e) {
      console.warn("Failed to log signup action", e);
    }
  },

  async signOut(): Promise<void> {
    try {
      await auditService.logAction("Logout", { action: "User triggered log out." });
    } catch (e) {
      console.warn("Failed to log logout action", e);
    }

    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new ApiError(error.message);
    }
  },

  async getCurrentSessionProfile(): Promise<UserSessionProfile | null> {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();
    if (sessionError || !session?.user) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", session.user.id)
      .single();

    if (profileError || !profile) {
      return null;
    }

    return {
      id: profile.id,
      email: profile.email,
      name: profile.name,
      role: profile.role,
      avatar_url: profile.avatar_url,
      phone: profile.phone,
      linkedin: profile.linkedin,
      experience: profile.experience,
      current_role: profile.current_role,
    };
  },

  async updatePassword(password: string): Promise<void> {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      throw new ApiError(error.message);
    }

    try {
      // Trigger Audit Log
      await auditService.logAction("Password Change", { success: true });
    } catch (e) {
      console.warn("Failed to log password change action", e);
    }
  },
};
export default authService;
