import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import {
  listAssignmentsForLecturer,
  listCoursesForLecturer,
  listModules,
  listQuizzes,
} from "@/lib/data/queries";
import { LecturerAssignmentsView } from "@/components/lecturer/LecturerAssignmentsView";
import { PageSkeleton } from "@/components/ui/DataState";

async function LecturerAssignmentsContent() {
  const { supabase, profile } = await requireRole(["lecturer"]);
  const [courses, modules, quizzes, assignments] = await Promise.all([
    listCoursesForLecturer(supabase, profile.id),
    listModules(supabase),
    listQuizzes(supabase),
    listAssignmentsForLecturer(supabase, profile.id),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-accent font-semibold">
          Coursework Publishing
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          Assignments
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Attach required worksheet files and assign modules or quizzes to enrolled students.
        </p>
      </div>

      <LecturerAssignmentsView
        lecturerId={profile.id}
        courses={courses}
        modules={modules}
        quizzes={quizzes}
        initialAssignments={assignments}
      />
    </div>
  );
}

export default function LecturerAssignmentsPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading assignments…" />}>
      <LecturerAssignmentsContent />
    </Suspense>
  );
}
