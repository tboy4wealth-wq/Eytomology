import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { UserProfile, UserRole } from "@/lib/types/ebma";

export interface AuthContext {
  supabase: Awaited<ReturnType<typeof createClient>>;
  profile: UserProfile;
}

export async function getAuthenticatedContext(): Promise<AuthContext | null> {
  // Supabase auth depends on the incoming request's cookies. With Cache
  // Components enabled, keep the auth lookup out of the prerender pass.
  await connection();

  if (!isSupabaseConfigured) return null;

  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();

  const claims = claimsData?.claims;
  const userId = claims?.sub;
  if (claimsError || !userId) return null;

  const { data: profileRow, error: profileError } = await supabase
    .from("profiles")
    .select("id, name, role, email, active, avatar_color")
    .eq("id", userId)
    .maybeSingle();

  if (profileError || !profileRow || !profileRow.active) {
    return null;
  }

  return {
    supabase,
    profile: {
      id: profileRow.id,
      name: profileRow.name,
      role: profileRow.role as UserRole,
      email: profileRow.email || (typeof claims.email === "string" ? claims.email : undefined),
      active: Boolean(profileRow.active),
      avatarColor: profileRow.avatar_color || "#0F6B52",
    },
  };
}

export async function requireAuthenticatedContext(): Promise<AuthContext> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) {
    redirect("/login");
  }
  return ctx;
}

export async function requireRole(
  allowedRoles: UserRole[],
): Promise<AuthContext> {
  const ctx = await requireAuthenticatedContext();
  if (!allowedRoles.includes(ctx.profile.role)) {
    redirect("/unauthorized");
  }
  return ctx;
}
