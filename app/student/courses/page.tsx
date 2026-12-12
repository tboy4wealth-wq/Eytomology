import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { listAvailableCoursesForStudent } from "@/lib/data/queries";
import { StudentCoursesView } from "@/components/student/StudentCoursesView";
import { PageSkeleton } from "@/components/ui/DataState";

async function StudentCoursesContent() {
  const { supabase, profile } = await requireRole(["student"]);
  const courses = await listAvailableCoursesForStudent(supabase);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-secondary font-semibold">
          Course Registration
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          Discover & Join Courses
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Enroll in your lecturer&apos;s cohort to receive class assignments and appear on their progress roster.
        </p>
      </div>

      <StudentCoursesView studentId={profile.id} initialCourses={courses} />
    </div>
  );
}

export default function StudentCoursesPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading courses…" />}>
      <StudentCoursesContent />
    </Suspense>
  );
}
