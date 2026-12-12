import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { listMedia, listModules } from "@/lib/data/queries";
import { MultimediaGalleryView } from "@/components/student/MultimediaGalleryView";
import { PageSkeleton } from "@/components/ui/DataState";

async function MultimediaContent({
  searchParams,
}: {
  searchParams: Promise<{ module?: string }>;
}) {
  const [query, { supabase }] = await Promise.all([
    searchParams,
    requireRole(["student"]),
  ]);

  const [media, modules] = await Promise.all([
    listMedia(supabase),
    listModules(supabase),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
          Curated Visuals & Study Plates
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          Multimedia Library
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Watch Chordata explanation videos, open unit PDFs with illustrations, and launch the interactive diagram.
        </p>
      </div>

      <MultimediaGalleryView
        media={media}
        modules={modules}
        initialModuleFilter={query.module || "all"}
      />
    </div>
  );
}

export default function StudentMultimediaPage({
  searchParams,
}: {
  searchParams: Promise<{ module?: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading multimedia…" />}>
      <MultimediaContent searchParams={searchParams} />
    </Suspense>
  );
}
