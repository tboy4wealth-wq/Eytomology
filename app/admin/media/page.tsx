import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { listMedia, listModules } from "@/lib/data/queries";
import { AdminMediaView } from "@/components/admin/AdminMediaView";
import { PageSkeleton } from "@/components/ui/DataState";

async function AdminMediaContent() {
  const { supabase, profile } = await requireRole(["admin"]);
  const [modules, media] = await Promise.all([
    listModules(supabase, { includeUnpublished: true }),
    listMedia(supabase),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-secondary font-semibold">
          Multimedia Registry
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          Media Manager
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Add or remove YouTube links, module PDFs, diagrams, and audio metadata.
        </p>
      </div>

      <AdminMediaView
        adminId={profile.id}
        modules={modules}
        initialMedia={media}
      />
    </div>
  );
}

export default function AdminMediaPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading media catalog…" />}>
      <AdminMediaContent />
    </Suspense>
  );
}
