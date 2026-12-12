import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { listCoursesForLecturer } from "@/lib/data/queries";
import { LecturerCoursesView } from "@/components/lecturer/LecturerCoursesView";
import { PageSkeleton } from "@/components/ui/DataState";

async function LecturerCoursesContent() {
  const { supabase, profile } = await requireRole(["lecturer"]);
  const courses = await listCoursesForLecturer(supabase, profile.id);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-secondary font-semibold">
          Course Sections
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          My Courses
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Students who join your courses appear in your student roster and receive your assignments.
        </p>
      </div>

      <LecturerCoursesView lecturerId={profile.id} initialCourses={courses} />
    </div>
  );
}

export default function LecturerCoursesPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading courses…" />}>
      <LecturerCoursesContent />
    </Suspense>
  );
}
