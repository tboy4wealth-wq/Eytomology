import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/AppShell";
import { PageSkeleton } from "@/components/ui/DataState";

async function AdminLayoutGate({ children }: { children: React.ReactNode }) {
  const { profile } = await requireRole(["admin"]);
  return <AppShell profile={profile}>{children}</AppShell>;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl p-6">
          <PageSkeleton label="Loading admin workspace…" />
        </div>
      }
    >
      <AdminLayoutGate>{children}</AdminLayoutGate>
    </Suspense>
  );
}
