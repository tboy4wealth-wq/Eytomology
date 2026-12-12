"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, ArrowRight, MailCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getRoleHomePath } from "@/lib/auth/permissions";
import type { UserRole } from "@/lib/types/ebma";

const ROLE_OPTIONS: { value: UserRole; label: string; hint: string }[] = [
  { value: "student", label: "Student", hint: "Modules, terms & quizzes" },
  { value: "lecturer", label: "Lecturer", hint: "Courses, notes & reports" },
  { value: "admin", label: "Admin", hint: "Users & curriculum" },
];

export function LoginForm({
  initialNotice,
  nextPath,
}: {
  initialNotice?: string;
  nextPath?: string;
}) {
  const [role, setRole] = useState<UserRole>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(initialNotice ?? null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!isSupabaseConfigured) {
      setError(
        "Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
      );
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError("Enter both your email address and password.");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const { data, error: signInErr } = await supabase.auth.signInWithPassword(
        {
          email: cleanEmail,
          password,
        },
      );

      if (signInErr || !data.user) {
        throw new Error(signInErr?.message || "Invalid email or password.");
      }

      const { data: profile, error: profErr } = await supabase
        .from("profiles")
        .select("id, name, role, active")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profErr || !profile) {
        await supabase.auth.signOut({ scope: "local" });
        throw new Error(
          "Your account exists in Auth, but has no EBMA profile row yet. Contact an administrator.",
        );
      }

      if (!profile.active) {
        await supabase.auth.signOut({ scope: "local" });
        throw new Error(
          "This account has been deactivated by an administrator.",
        );
      }

      if (profile.role !== role) {
        await supabase.auth.signOut({ scope: "local" });
        throw new Error(
          `This account is registered as ${profile.role}. Select the matching role to sign in.`,
        );
      }

      const targetHome = getRoleHomePath(profile.role as UserRole);
      const safeNext =
        nextPath &&
        nextPath.startsWith("/") &&
        !nextPath.startsWith("//") &&
        (nextPath.startsWith(targetHome) || nextPath === "/settings")
          ? nextPath
          : targetHome;

      // A full navigation starts only after Supabase has persisted the SSR
      // cookies, avoiding a prefetched server request without the new session.
      window.location.assign(safeNext);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not sign in.";
      setError(
        message === "Failed to fetch" ||
          message.toLowerCase().includes("network request failed")
          ? "EBMA could not reach Supabase. Check the project URL in ebma-web/.env.local and confirm that the Supabase project is active and your internet connection is working. After changing .env.local, stop and restart the development server."
          : message,
      );
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setNotice(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes("@")) {
      setError("Enter your email address above before requesting a new link.");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error: resendErr } = await supabase.auth.resend({
        type: "signup",
        email: cleanEmail,
        options: { emailRedirectTo: redirectTo },
      });
      if (resendErr) throw new Error(resendErr.message);
      setNotice(
        "A fresh confirmation link was sent to your email. Open only the newest link.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not resend confirmation email.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-2">
          Account role
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {ROLE_OPTIONS.map((opt) => {
            const active = role === opt.value;
            return (
              <label
                key={opt.value}
                className={`cursor-pointer rounded-xl border p-2.5 text-center transition-colors ${
                  active
                    ? "border-primary bg-primary-soft text-primary font-semibold"
                    : "border-border bg-surface hover:bg-surface-alt text-text"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={opt.value}
                  checked={active}
                  onChange={() => {
                    setRole(opt.value);
                    setError(null);
                  }}
                  className="visually-hidden"
                />
                <span className="block text-sm">{opt.label}</span>
              </label>
            );
          })}
        </div>
        <p className="mt-1.5 text-xs text-text-muted">
          Role access is verified from your backend EBMA profile after sign-in.
        </p>
      </fieldset>

      <div>
        <label
          htmlFor="login-email"
          className="block text-sm font-medium text-text mb-1.5"
        >
          Email address
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          spellCheck={false}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@university.edu"
          className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-text min-h-[44px]"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="login-password"
            className="block text-sm font-medium text-text"
          >
            Password
          </label>
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-pressed={showPassword}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            {showPassword ? (
              <>
                <EyeOff className="h-3.5 w-3.5" /> Hide
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" /> Show
              </>
            )}
          </button>
        </div>
        <input
          id="login-password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-text min-h-[44px]"
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-sm text-danger font-medium"
        >
          {error}
        </div>
      ) : null}

      {notice ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-primary/30 bg-primary-soft px-3.5 py-2.5 text-sm text-primary font-medium"
        >
          <MailCheck className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{notice}</span>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-fg hover:opacity-95 disabled:opacity-60 min-h-[46px]"
      >
        <span>{busy ? "Signing in…" : "Sign in"}</span>
        <ArrowRight className="h-4 w-4" />
      </button>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 text-xs">
        <Link
          href="/register"
          className="font-semibold text-primary hover:underline"
        >
          New student? Create an account
        </Link>
        <button
          type="button"
          onClick={handleResend}
          disabled={busy}
          className="text-text-muted hover:text-text underline"
        >
          Resend confirmation email
        </button>
      </div>
    </form>
  );
}
