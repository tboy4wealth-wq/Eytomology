import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { EmailOtpType } from "@supabase/supabase-js";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const errorDesc = searchParams.get("error_description");

  const loginUrl = new URL("/login", origin);

  if (errorDesc) {
    loginUrl.searchParams.set("notice", errorDesc);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const supabase = await createClient();
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) throw error;
    } else if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type,
      });
      if (error) throw error;
    }

    // Match EBMA mobile policy: clear session after confirmation so user explicitly signs in.
    await supabase.auth.signOut({ scope: "local" });
    loginUrl.searchParams.set(
      "notice",
      "Email confirmed. You can now sign in to EBMA.",
    );
  } catch (err) {
    loginUrl.searchParams.set(
      "notice",
      err instanceof Error
        ? err.message
        : "Confirmation link expired or invalid. Request a new email.",
    );
  }

  return NextResponse.redirect(loginUrl);
}
