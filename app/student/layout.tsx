import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/AppShell";
import { PageSkeleton } from "@/components/ui/DataState";

async function StudentLayoutGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireRole(["student"]);
  return <AppShell profile={profile}>{children}</AppShell>;
}

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl p-6">
          <PageSkeleton label="Loading student workspace…" />
        </div>
      }
    >
      <StudentLayoutGate>{children}</StudentLayoutGate>
    </Suspense>
  );
}
