import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { listMedia, listModules } from "@/lib/data/queries";
import { LecturerMediaView } from "@/components/lecturer/LecturerMediaView";
import { PageSkeleton } from "@/components/ui/DataState";

async function LecturerMediaContent() {
  const { supabase, profile } = await requireRole(["lecturer"]);
  const [modules, media] = await Promise.all([
    listModules(supabase),
    listMedia(supabase),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
          Curated Multimedia
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          Video Library
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Add validated YouTube video links for Chordata modules and preview existing videos.
        </p>
      </div>

      <LecturerMediaView
        lecturerId={profile.id}
        modules={modules}
        initialMedia={media}
      />
    </div>
  );
}

export default function LecturerMediaPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading video library…" />}>
      <LecturerMediaContent />
    </Suspense>
  );
}
