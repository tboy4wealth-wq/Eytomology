import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { listLecturerStudents } from "@/lib/data/queries";
import { EmptyState, PageSkeleton } from "@/components/ui/DataState";

async function LecturerStudentsContent() {
  const { supabase } = await requireRole(["lecturer"]);
  const students = await listLecturerStudents(supabase);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
          Enrolled Cohort
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          Students
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Showing only students enrolled in your courses (enforced by Row-Level Security).
        </p>
      </div>

      {students.length === 0 ? (
        <EmptyState
          title="No enrolled students yet"
          hint="Create a course and ask your students to join it from their Courses page."
          action={
            <Link
              href="/lecturer/courses"
              className="inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-fg"
            >
              Manage courses
            </Link>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {students.map((student) => (
            <Link
              key={student.id}
              href={`/lecturer/students/${student.id}`}
              className="group rounded-2xl border border-border bg-surface p-4 flex items-center gap-3.5 hover:border-primary transition-colors"
            >
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: student.avatarColor }}
                aria-hidden="true"
              >
                {student.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm text-text truncate group-hover:text-primary">
                  {student.name}
                </p>
                <p className="text-xs text-text-muted truncate">
                  {student.email || "Student"}
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-text-muted group-hover:text-primary shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function LecturerStudentsPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading students…" />}>
      <LecturerStudentsContent />
    </Suspense>
  );
}
