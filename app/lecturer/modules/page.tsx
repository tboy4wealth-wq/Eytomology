import { Suspense } from "react";
import Link from "next/link";
import { PlusSquare } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { listLessons, listModules } from "@/lib/data/queries";
import { LecturerModulesView } from "@/components/lecturer/LecturerModulesView";
import { PageSkeleton } from "@/components/ui/DataState";

async function LecturerModulesContent() {
  const { supabase, profile } = await requireRole(["lecturer"]);
  const [modules, lessons] = await Promise.all([
    listModules(supabase),
    listLessons(supabase),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
            Curriculum & Notes
          </p>
          <h1 className="font-display text-3xl font-bold text-text mt-1">
            Modules & Learning Notes
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Review module outlines and publish additional notes or attached documents for students.
          </p>
        </div>

        <Link
          href="/lecturer/notes/new"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg hover:opacity-95"
        >
          <PlusSquare className="h-4 w-4" /> Create note
        </Link>
      </div>

      <LecturerModulesView
        lecturerId={profile.id}
        modules={modules}
        initialLessons={lessons}
      />
    </div>
  );
}

export default function LecturerModulesPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading modules…" />}>
      <LecturerModulesContent />
    </Suspense>
  );
}
