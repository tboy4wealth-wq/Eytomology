import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import {
  listAssignmentsForStudent,
  listModules,
  listQuizzes,
} from "@/lib/data/queries";
import { StudentAssignmentsView } from "@/components/student/StudentAssignmentsView";
import { PageSkeleton } from "@/components/ui/DataState";

async function StudentAssignmentsContent() {
  const { supabase, profile } = await requireRole(["student"]);
  const [assignments, modules, quizzes] = await Promise.all([
    listAssignmentsForStudent(supabase, profile.id),
    listModules(supabase),
    listQuizzes(supabase),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-secondary font-semibold">
          Coursework & Deadlines
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          Class Assignments
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Download assignment briefs, review linked modules and quizzes, and submit your completion status.
        </p>
      </div>

      <StudentAssignmentsView
        studentId={profile.id}
        initialAssignments={assignments}
        modules={modules}
        quizzes={quizzes}
      />
    </div>
  );
}

export default function StudentAssignmentsPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading assignments…" />}>
      <StudentAssignmentsContent />
    </Suspense>
  );
}
