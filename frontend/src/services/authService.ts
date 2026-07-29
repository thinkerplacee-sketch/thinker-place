// src/services/authService.ts
import { supabase, supabaseUrl } from "@/lib/supabaseClient";
import { AuthenticationError, ApiError } from "@/utils/errors";
import { auditService } from "./auditService";

export interface UserSessionProfile {
  id: string;
  email: string;
  name: string;
  role: "admin" | "candidate";
  avatar_url?: string | null;
  phone?: string | null;
  linkedin?: string | null;
  experience?: string | null;
  current_role?: string | null;

  // New detailed profile fields
  date_of_birth?: string | null;
  location?: string | null;
  nationality?: string | null;
  current_title?: string | null;
  current_company?: string | null;
  total_experience?: string | null;
  notice_period?: string | null;
  summary?: string | null;
  experience_history?: any[] | null;
  education_history?: any[] | null;
  skills_list?: string[] | null;
  languages_list?: string[] | null;
  portfolio_url?: string | null;
}

const isSupabaseConfigured = () => {
  return !supabaseUrl.includes("placeholder");
};

const getSessionKey = () => {
  if (typeof window !== 'undefined') {
    if (window.location.pathname.startsWith('/admin')) {
      return "thinker_place_admin_active_session";
    }
    if (window.location.pathname.startsWith('/candidate')) {
      return "thinker_place_candidate_active_session";
    }
    if (localStorage.getItem("thinker_place_candidate_active_session")) {
      return "thinker_place_candidate_active_session";
    }
    if (localStorage.getItem("thinker_place_admin_active_session")) {
      return "thinker_place_admin_active_session";
    }
  }
  return "thinker_place_active_session";
};

export const authService = {
  async signIn(email: string, password: string): Promise<UserSessionProfile> {
    // Force allow static admin credentials to bypass any local storage staleness or Supabase configuration
    if (email === "thinkerplacee@gmail.com" && password === "thinkerplace@admin") {
      const sessionProfile: UserSessionProfile = {
        id: "admin-user-id",
        email: "thinkerplacee@gmail.com",
        name: "System Admin",
        role: "admin",
        avatar_url: null,
      };
      
      localStorage.setItem(getSessionKey(), JSON.stringify(sessionProfile));
      localStorage.setItem("admin_user", JSON.stringify({ name: sessionProfile.name, email: sessionProfile.email }));
      
      await auditService.logAction("Login", { email: sessionProfile.email, role: "admin", simulated: true });
      return sessionProfile;
    }

    if (!isSupabaseConfigured()) {
      // Fallback: Local Storage Mock Database
      const usersRaw = localStorage.getItem("thinker_place_mock_users");
      const users = usersRaw ? JSON.parse(usersRaw) : [];
      let user = users.find((u: any) => u.email === email && u.password === password);

      if (!user) {
        throw new AuthenticationError("Invalid email or password.");
      }

      const sessionProfile: UserSessionProfile = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar_url: null,
        phone: user.phone,
        linkedin: user.linkedin,
        experience: user.experience,
        current_role: user.current_role,
      };

      localStorage.setItem(getSessionKey(), JSON.stringify(sessionProfile));
      
      // Seed initial admin session in local storage for index page greeting
      if (user.role === "admin") {
        localStorage.setItem("admin_user", JSON.stringify({ name: user.name, email: user.email }));
      }

      await auditService.logAction("Login", { email: user.email, role: user.role, simulated: true });
      return sessionProfile;
    }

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
    await auditService.logAction("Login", { email: profile.email, role: profile.role });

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

  async signInWithGoogle(role: "admin" | "candidate" = "candidate", redirectPath?: string): Promise<UserSessionProfile> {
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!googleClientId) {
      console.warn("Google Client ID not found in environment variables.");
    }

    const simulateGoogleLogin = async () => {
      const simulatedEmail = role === "admin" ? "admin.google@thinkerplace.com" : "vaishnavi.google@gmail.com";
      const simulatedName = role === "admin" ? "Google Admin" : "Vaishnavi Dattatray Shinde";

      const usersRaw = localStorage.getItem("thinker_place_mock_users");
      const users = usersRaw ? JSON.parse(usersRaw) : [];
      let user = users.find((u: any) => u.email === simulatedEmail);

      if (!user) {
        user = {
          id: "google-user-" + Math.random().toString(36).substring(2, 9),
          email: simulatedEmail,
          password: "google-oauth-simulated",
          name: simulatedName,
          role: role,
          created_at: new Date().toISOString()
        };
        users.push(user);
        localStorage.setItem("thinker_place_mock_users", JSON.stringify(users));

        // Add to profiles
        const profilesRaw = localStorage.getItem("thinker_place_profiles");
        const profiles = profilesRaw ? JSON.parse(profilesRaw) : [];
        if (!profiles.some((p: any) => p.email === simulatedEmail)) {
          profiles.push({
            id: user.id,
            name: simulatedName,
            email: simulatedEmail,
            role: role,
            created_at: new Date().toISOString()
          });
          localStorage.setItem("thinker_place_profiles", JSON.stringify(profiles));
        }
      }

      const sessionProfile: UserSessionProfile = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar_url: "https://lh3.googleusercontent.com/a/default-user",
        phone: user.phone,
        linkedin: user.linkedin,
        experience: user.experience,
        current_role: user.current_role,
      };

      localStorage.setItem(getSessionKey(), JSON.stringify(sessionProfile));
      if (role === "admin") {
        localStorage.setItem("admin_user", JSON.stringify({ name: user.name, email: user.email }));
      }

      await auditService.logAction("Login (Google OAuth)", { email: user.email, role: user.role, simulated: true });
      return sessionProfile;
    };

    if (!isSupabaseConfigured() || localStorage.getItem("force_placeholder") === "true") {
      return simulateGoogleLogin();
    }

    // Live Supabase OAuth
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin + (redirectPath || (role === "admin" ? "/admin" : "/candidate")),
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });

      if (error) {
        if (error.message.includes("not enabled") || error.message.includes("Unsupported provider") || (error as any).status === 400) {
          console.warn("Supabase Google Auth provider is not enabled in backend dashboard yet. Falling back to local Google OAuth simulation.");
          return simulateGoogleLogin();
        }
        throw new AuthenticationError(error.message);
      }
    } catch (err: any) {
      if (err.message?.includes("not enabled") || err.message?.includes("Unsupported provider") || err.status === 400 || err.name === "AuthRetryableFetchError") {
        console.warn("Supabase Google Auth provider is not enabled in backend dashboard yet. Falling back to local Google OAuth simulation.");
        return simulateGoogleLogin();
      }
      throw err;
    }

    return {
      id: "redirecting",
      email: "",
      name: "Redirecting...",
      role: role
    };
  },

  async signInWithLinkedIn(role: "admin" | "candidate" = "candidate", redirectPath?: string): Promise<UserSessionProfile> {
    const simulateLinkedInLogin = async () => {
      const simulatedEmail = role === "admin" ? "admin.linkedin@thinkerplace.com" : "candidate.linkedin@gmail.com";
      const simulatedName = role === "admin" ? "LinkedIn Admin" : "LinkedIn Candidate";

      const usersRaw = localStorage.getItem("thinker_place_mock_users");
      const users = usersRaw ? JSON.parse(usersRaw) : [];
      let user = users.find((u: any) => u.email === simulatedEmail);

      if (!user) {
        user = {
          id: "linkedin-user-" + Math.random().toString(36).substring(2, 9),
          email: simulatedEmail,
          password: "linkedin-oauth-simulated",
          name: simulatedName,
          role: role,
          created_at: new Date().toISOString()
        };
        users.push(user);
        localStorage.setItem("thinker_place_mock_users", JSON.stringify(users));

        const profilesRaw = localStorage.getItem("thinker_place_profiles");
        const profiles = profilesRaw ? JSON.parse(profilesRaw) : [];
        if (!profiles.some((p: any) => p.email === simulatedEmail)) {
          profiles.push({
            id: user.id,
            name: simulatedName,
            email: simulatedEmail,
            role: role,
            created_at: new Date().toISOString()
          });
          localStorage.setItem("thinker_place_profiles", JSON.stringify(profiles));
        }
      }

      const sessionProfile: UserSessionProfile = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar_url: null,
        phone: user.phone,
        linkedin: user.linkedin,
        experience: user.experience,
        current_role: user.current_role,
      };

      localStorage.setItem(getSessionKey(), JSON.stringify(sessionProfile));
      if (role === "admin") {
        localStorage.setItem("admin_user", JSON.stringify({ name: user.name, email: user.email }));
      }

      await auditService.logAction("Login (LinkedIn OAuth)", { email: user.email, role: user.role, simulated: true });
      return sessionProfile;
    };

    if (!isSupabaseConfigured() || localStorage.getItem("force_placeholder") === "true") {
      return simulateLinkedInLogin();
    }

    try {
      let { error } = await supabase.auth.signInWithOAuth({
        provider: "linkedin_oidc",
        options: {
          redirectTo: window.location.origin + (redirectPath || (role === "admin" ? "/admin" : "/candidate")),
        },
      });

      if (error && (error.message.includes("provider") || error.message.includes("not enabled"))) {
        const res = await supabase.auth.signInWithOAuth({
          provider: "linkedin" as any,
          options: {
            redirectTo: window.location.origin + (redirectPath || (role === "admin" ? "/admin" : "/candidate")),
          },
        });
        error = res.error;
      }

      if (error) {
        if (error.message.includes("not enabled") || error.message.includes("Unsupported provider") || (error as any).status === 400) {
          console.warn("Supabase LinkedIn Auth provider is not enabled in backend dashboard yet. Falling back to local LinkedIn OAuth simulation.");
          return simulateLinkedInLogin();
        }
        throw new AuthenticationError(error.message);
      }
    } catch (err: any) {
      if (err.message?.includes("not enabled") || err.message?.includes("Unsupported provider") || err.status === 400 || err.name === "AuthRetryableFetchError") {
        console.warn("Supabase LinkedIn Auth provider is not enabled in backend dashboard yet. Falling back to local LinkedIn OAuth simulation.");
        return simulateLinkedInLogin();
      }
      throw err;
    }

    return {
      id: "redirecting",
      email: "",
      name: "Redirecting...",
      role: role
    };
  },

  async signUp(email: string, password: string, name: string, role: "admin" | "candidate" = "candidate", options?: { phone?: string; linkedin?: string; experience?: string; currentRole?: string }): Promise<void> {
    if (!isSupabaseConfigured()) {
      // Fallback: Store mock user locally
      const usersRaw = localStorage.getItem("thinker_place_mock_users");
      const users = usersRaw ? JSON.parse(usersRaw) : [];

      if (users.some((u: any) => u.email === email)) {
        throw new ApiError("User with this email already exists.");
      }

      const newId = "mock-user-" + Math.random().toString(36).substring(2, 9);
      const newUser = {
        id: newId,
        email,
        password, // stored in plain text purely for mock local client-side testing
        name,
        role,
        created_at: new Date().toISOString()
      };

      users.push(newUser);
      localStorage.setItem("thinker_place_mock_users", JSON.stringify(users));

      // Add to mock profiles
      const profilesRaw = localStorage.getItem("thinker_place_profiles");
      const profiles = profilesRaw ? JSON.parse(profilesRaw) : [];
      profiles.push({
        id: newId,
        name,
        email,
        role,
        phone: options?.phone,
        linkedin: options?.linkedin,
        experience: options?.experience,
        current_role: options?.currentRole,
        created_at: new Date().toISOString()
      });
      localStorage.setItem("thinker_place_profiles", JSON.stringify(profiles));

      await auditService.logAction("Sign Up", { email, name, role, simulated: true });
      return;
    }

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
    } catch (_) {
      // audit logging is best-effort
    }
  },

  async signOut(): Promise<void> {
    await auditService.logAction("Logout", { action: "User triggered log out." });

    if (!isSupabaseConfigured()) {
      localStorage.removeItem(getSessionKey());
      localStorage.removeItem("admin_user");
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new ApiError(error.message);
    }
  },

  async getCurrentSessionProfile(): Promise<UserSessionProfile | null> {
    if (!isSupabaseConfigured()) {
      const active = localStorage.getItem(getSessionKey());
      return active ? JSON.parse(active) : null;
    }

    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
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
    if (!isSupabaseConfigured()) {
      const active = localStorage.getItem(getSessionKey());
      if (active) {
        const session = JSON.parse(active);
        const usersRaw = localStorage.getItem("thinker_place_mock_users");
        const users = usersRaw ? JSON.parse(usersRaw) : [];
        const userIndex = users.findIndex((u: any) => u.id === session.id);
        if (userIndex !== -1) {
          users[userIndex].password = password;
          localStorage.setItem("thinker_place_mock_users", JSON.stringify(users));
        }
      }
      await auditService.logAction("Password Change", { success: true, simulated: true });
      return;
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      throw new ApiError(error.message);
    }

    // Trigger Audit Log
    await auditService.logAction("Password Change", { success: true });
  }
};
export default authService;
