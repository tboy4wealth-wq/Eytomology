"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Eye, EyeOff, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{
    needsConfirmation: boolean;
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured) {
      setError("Supabase environment variables are not configured.");
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      setError("Full name is required.");
      return;
    }
    if (!cleanEmail.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const { data, error: signUpErr } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            name: cleanName,
            role: "student",
          },
        },
      });

      if (signUpErr) {
        if (/already registered|already exists/i.test(signUpErr.message)) {
          throw new Error(
            "An account already exists with this email. Sign in instead.",
          );
        }
        throw new Error(signUpErr.message);
      }

      if (data.user?.identities?.length === 0) {
        throw new Error(
          "An account already exists with this email. Sign in instead.",
        );
      }

      if (data.session) {
        await supabase.auth.signOut({ scope: "local" });
      }

      const needsConfirmation = !data.session;
      setDone({
        needsConfirmation,
        message: needsConfirmation
          ? "A confirmation link was sent to your email. Open the newest link to verify your account before signing in."
          : "Student account created successfully. You can now sign in with your email and password.",
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create account.",
      );
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="text-center space-y-4 py-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          {done.needsConfirmation ? (
            <Mail className="h-6 w-6" />
          ) : (
            <CheckCircle2 className="h-6 w-6" />
          )}
        </div>
        <h2 className="font-display text-2xl font-bold text-text">
          {done.needsConfirmation ? "Check your email" : "Account created"}
        </h2>
        <p className="text-sm leading-relaxed text-text-muted">
          {done.message}
        </p>
        <Link
          href="/login"
          className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-fg hover:opacity-95"
        >
          Proceed to Sign In
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label
          htmlFor="register-name"
          className="block text-sm font-medium text-text mb-1.5"
        >
          Full name
        </label>
        <input
          id="register-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Adaobi Okafor"
          className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-text min-h-[44px]"
        />
      </div>

      <div>
        <label
          htmlFor="register-email"
          className="block text-sm font-medium text-text mb-1.5"
        >
          Email address
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="username"
          spellCheck={false}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="student@university.edu"
          className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-text min-h-[44px]"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="register-password"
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
          id="register-password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          minLength={6}
          required
          aria-describedby="register-password-help"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-text min-h-[44px]"
        />
        <p id="register-password-help" className="mt-1 text-xs text-text-muted">
          At least 6 characters. Staff accounts are provisioned separately by administrators.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-sm text-danger font-medium"
        >
          {error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-fg hover:opacity-95 disabled:opacity-60 min-h-[46px]"
      >
        {busy ? "Creating account…" : "Create student account"}
      </button>

      <p className="text-center text-xs text-text-muted pt-1">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
