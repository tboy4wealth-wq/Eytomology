"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, KeyRound, LogOut, Monitor, Moon, Sun, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { updateOwnProfile } from "@/lib/data/mutations";
import { useTheme, type ThemePreference } from "@/components/theme/ThemeProvider";
import { useToast } from "@/components/ui/ToastProvider";
import type { UserProfile } from "@/lib/types/ebma";

export function SettingsView({ initialProfile }: { initialProfile: UserProfile }) {
  const router = useRouter();
  const toast = useToast();
  const { preference, systemTheme, textScale, setPreference, setTextScale } =
    useTheme();

  const [profile, setProfile] = useState(initialProfile);
  const [name, setName] = useState(initialProfile.name);
  const [savingProfile, setSavingProfile] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.show("Enter your display name.", "error");
      return;
    }
    setSavingProfile(true);
    try {
      const supabase = createClient();
      const updated = await updateOwnProfile(supabase, profile.id, { name });
      setProfile(updated);
      toast.show("Profile updated.", "success");
      router.refresh();
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not update profile.",
        "error",
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.show("Use a password with at least 6 characters.", "error");
      return;
    }
    if (password !== confirmPassword) {
      toast.show("The passwords do not match.", "error");
      return;
    }
    setSavingPassword(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw new Error(error.message);
      setPassword("");
      setConfirmPassword("");
      toast.show("Password updated.", "success");
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not update password.",
        "error",
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut({ scope: "local" });
    router.replace("/login");
    router.refresh();
  };

  const themeChoices: {
    value: ThemePreference;
    label: string;
    detail: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      value: "system",
      label: "System",
      detail: `Currently ${systemTheme}`,
      icon: Monitor,
    },
    { value: "light", label: "Light", detail: "Specimen ivory", icon: Sun },
    { value: "dark", label: "Dark", detail: "Abyssal slate", icon: Moon },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
          Account & Preferences
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          Settings
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Signed in as <strong className="text-text">{profile.name}</strong> ({profile.role})
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile Form */}
        <section className="rounded-3xl border border-border bg-surface p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <User className="h-5 w-5 text-primary" />
            <h2 className="font-display text-xl font-bold text-text">
              Profile details
            </h2>
          </div>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label
                htmlFor="settings-name"
                className="block text-sm font-medium text-text mb-1.5"
              >
                Full name
              </label>
              <input
                id="settings-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-text-muted">
                Email address
              </span>
              <p className="mt-1 text-sm text-text font-medium">
                {profile.email || "—"}
              </p>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-fg hover:opacity-95 disabled:opacity-60"
            >
              {savingProfile ? "Saving…" : "Save profile"}
            </button>
          </form>
        </section>

        {/* Password Form */}
        <section className="rounded-3xl border border-border bg-surface p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-primary" />
            <h2 className="font-display text-xl font-bold text-text">
              Change password
            </h2>
          </div>
          <form onSubmit={handleSavePassword} className="space-y-4">
            <div>
              <label
                htmlFor="new-password"
                className="block text-sm font-medium text-text mb-1.5"
              >
                New password
              </label>
              <input
                id="new-password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
              />
            </div>
            <div>
              <label
                htmlFor="confirm-password"
                className="block text-sm font-medium text-text mb-1.5"
              >
                Confirm new password
              </label>
              <input
                id="confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
              />
            </div>
            <button
              type="submit"
              disabled={savingPassword}
              className="rounded-xl border border-primary bg-primary-soft px-5 py-2.5 text-sm font-bold text-primary hover:bg-primary hover:text-primary-fg transition-colors disabled:opacity-60"
            >
              {savingPassword ? "Updating…" : "Update password"}
            </button>
          </form>
        </section>
      </div>

      {/* Appearance & Accessibility */}
      <section className="rounded-3xl border border-border bg-surface p-6 space-y-5">
        <h2 className="font-display text-xl font-bold text-text">
          Display & accessibility
        </h2>

        <fieldset>
          <legend className="text-sm font-medium text-text mb-2.5">
            Color theme
          </legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {themeChoices.map((choice) => {
              const Icon = choice.icon;
              const selected = preference === choice.value;
              return (
                <button
                  key={choice.value}
                  type="button"
                  onClick={() => setPreference(choice.value)}
                  aria-pressed={selected}
                  className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-colors ${
                    selected
                      ? "border-primary bg-primary-soft text-text"
                      : "border-border bg-bg hover:bg-surface-alt text-text"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-semibold">{choice.label}</p>
                      <p className="text-xs text-text-muted">{choice.detail}</p>
                    </div>
                  </div>
                  {selected ? <Check className="h-4 w-4 text-primary" /> : null}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="flex items-center justify-between gap-4 pt-3 border-t border-border">
          <div>
            <label
              htmlFor="larger-text-toggle"
              className="text-sm font-semibold text-text block"
            >
              Larger reading text
            </label>
            <p className="text-xs text-text-muted">
              Increases base typography scale for long lesson reading sessions.
            </p>
          </div>
          <input
            id="larger-text-toggle"
            type="checkbox"
            checked={textScale === "large"}
            onChange={(e) =>
              setTextScale(e.target.checked ? "large" : "normal")
            }
            className="h-5 w-5 rounded cursor-pointer"
          />
        </div>
      </section>

      {/* About & Sign out */}
      <section className="rounded-3xl border border-border bg-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h2 className="font-display text-lg font-bold text-text">
            About EBMA
          </h2>
          <p className="text-sm text-text-muted leading-relaxed">
            EBMA (Etymology-Based Multimedia Application) supports teaching and
            learning of Chordates for university pre-service Biology teachers.
            All roles, courses, notes, and certified quiz attempts connect
            directly to the shared Supabase backend.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-danger/50 px-5 py-2.5 text-sm font-bold text-danger hover:bg-danger/10"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </section>
    </div>
  );
}
