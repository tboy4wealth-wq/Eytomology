import { Suspense } from "react";
import { requireAuthenticatedContext } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/AppShell";
import { SettingsView } from "@/components/settings/SettingsView";
import { PageSkeleton } from "@/components/ui/DataState";

async function SettingsGate() {
  const { profile } = await requireAuthenticatedContext();
  return (
    <AppShell profile={profile}>
      <SettingsView initialProfile={profile} />
    </AppShell>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl p-6">
          <PageSkeleton label="Loading settings…" />
        </div>
      }
    >
      <SettingsGate />
    </Suspense>
  );
}
