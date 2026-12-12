import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { listModules } from "@/lib/data/queries";
import { LecturerNoteForm } from "@/components/lecturer/LecturerNoteForm";
import { PageSkeleton } from "@/components/ui/DataState";

async function CreateNoteContent({
  searchParams,
}: {
  searchParams: Promise<{ module?: string }>;
}) {
  const [query, { supabase, profile }] = await Promise.all([
    searchParams,
    requireRole(["lecturer"]),
  ]);
  const modules = await listModules(supabase);

  return (
    <div className="space-y-6">
      <Link
        href="/lecturer/modules"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Modules & Notes
      </Link>

      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
          Author Study Material
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          Create a Learning Note
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Published notes become immediately readable to students inside the selected Chordata module.
        </p>
      </div>

      <LecturerNoteForm
        lecturerId={profile.id}
        modules={modules}
        initialModuleId={query.module}
      />
    </div>
  );
}

export default function LecturerCreateNotePage({
  searchParams,
}: {
  searchParams: Promise<{ module?: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading note editor…" />}>
      <CreateNoteContent searchParams={searchParams} />
    </Suspense>
  );
}
