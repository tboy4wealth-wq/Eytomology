import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { listAllUsers } from "@/lib/data/queries";
import { AdminUsersView } from "@/components/admin/AdminUsersView";
import { PageSkeleton } from "@/components/ui/DataState";

async function AdminUsersContent() {
  const { supabase, profile } = await requireRole(["admin"]);
  const users = await listAllUsers(supabase);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-accent font-semibold">
          Identity & Access
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          User Management & Roles
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Provision new accounts through the secure backend Edge Function and manage role assignments or active status.
        </p>
      </div>

      <AdminUsersView currentAdminId={profile.id} initialUsers={users} />
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading user directory…" />}>
      <AdminUsersContent />
    </Suspense>
  );
}
