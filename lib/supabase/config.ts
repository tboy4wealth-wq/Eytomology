const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const rawKey = (
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)?.trim();

export const SUPABASE_URL = rawUrl || "";
export const SUPABASE_PUBLISHABLE_KEY = rawKey || "";

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
    SUPABASE_PUBLISHABLE_KEY &&
    !SUPABASE_URL.includes("your-project") &&
    !SUPABASE_URL.includes("example.supabase.co") &&
    SUPABASE_URL.startsWith("http"),
);
