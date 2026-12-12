import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/AppShell";
import { PageSkeleton } from "@/components/ui/DataState";

async function LecturerLayoutGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireRole(["lecturer"]);
  return <AppShell profile={profile}>{children}</AppShell>;
}

export default function LecturerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl p-6">
          <PageSkeleton label="Loading lecturer workspace…" />
        </div>
      }
    >
      <LecturerLayoutGate>{children}</LecturerLayoutGate>
    </Suspense>
  );
}
