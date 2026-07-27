import { createClient } from "@supabase/supabase-js";

// Vite handles environment variables with import.meta.env.
export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables. Please check your .env file.");
}

const isBrowser = typeof window !== "undefined";
let storageKey = "thinker-place-auth-token"; // Default fallback

if (isBrowser) {
  if (window.location.pathname.startsWith("/admin")) {
    storageKey = "thinker-place-admin-auth-token";
  } else if (window.location.pathname.startsWith("/candidate")) {
    storageKey = "thinker-place-candidate-auth-token";
  }
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storageKey,
  },
});
