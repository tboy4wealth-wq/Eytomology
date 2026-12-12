import { Suspense } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  FileText,
  GraduationCap,
  PlusSquare,
  Users,
  Video,
} from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import {
  deriveSupportTopics,
  getLecturerClassSummary,
  listAssignmentsForLecturer,
  listCoursesForLecturer,
  listLecturerStudents,
} from "@/lib/data/queries";
import { EmptyState, PageSkeleton, ProgressBar } from "@/components/ui/DataState";

async function LecturerDashboardContent() {
  const { supabase, profile } = await requireRole(["lecturer"]);
  const [summary, courses, students, assignments] = await Promise.all([
    getLecturerClassSummary(supabase),
    listCoursesForLecturer(supabase, profile.id),
    listLecturerStudents(supabase),
    listAssignmentsForLecturer(supabase, profile.id),
  ]);

  const supportTopics = deriveSupportTopics(summary);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-mono-code text-xs uppercase tracking-wider text-secondary font-semibold">
            Faculty Teaching Workspace
          </p>
          <h1 className="font-display text-3xl font-bold text-text mt-1">
            Lecturer Overview
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Monitor enrolled cohort progress, publish Chordata notes, assign coursework, and curate videos.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/lecturer/notes/new"
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg hover:opacity-95"
          >
            <PlusSquare className="h-4 w-4" /> Create note
          </Link>
          <Link
            href="/lecturer/assignments"
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-text hover:border-primary"
          >
            <FileText className="h-4 w-4" /> New assignment
          </Link>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/lecturer/courses"
          prefetch={false}
          className="rounded-3xl border border-border bg-surface p-5 hover:border-primary transition-colors"
        >
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">
              My courses
            </span>
            <GraduationCap className="h-4 w-4 text-secondary" />
          </div>
          <p className="font-display text-3xl font-bold text-text mt-2">
            {courses.length}
          </p>
          <p className="text-xs text-primary font-semibold mt-1">
            Manage courses →
          </p>
        </Link>

        <Link
          href="/lecturer/students"
          prefetch={false}
          className="rounded-3xl border border-border bg-surface p-5 hover:border-primary transition-colors"
        >
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Enrolled students
            </span>
            <Users className="h-4 w-4 text-primary" />
          </div>
          <p className="font-display text-3xl font-bold text-text mt-2">
            {students.length}
          </p>
          <p className="text-xs text-primary font-semibold mt-1">
            View student reports →
          </p>
        </Link>

        <Link
          href="/lecturer/assignments"
          prefetch={false}
          className="rounded-3xl border border-border bg-surface p-5 hover:border-primary transition-colors"
        >
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Published assignments
            </span>
            <FileText className="h-4 w-4 text-accent" />
          </div>
          <p className="font-display text-3xl font-bold text-text mt-2">
            {assignments.length}
          </p>
          <p className="text-xs text-primary font-semibold mt-1">
            Manage assignments →
          </p>
        </Link>
      </div>

      {/* Support Topics */}
      {supportTopics.length > 0 ? (
        <section className="rounded-3xl border border-warning/40 bg-accent-soft p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-warning">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <h2 className="font-display text-lg font-bold text-text">
              Topics needing support
            </h2>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {supportTopics.map((topic) => (
              <div
                key={topic.moduleId}
                className="rounded-2xl border border-border bg-surface p-3.5"
              >
                <p className="font-semibold text-sm text-text">
                  {topic.moduleTitle}
                </p>
                <p className="text-xs text-warning font-medium mt-0.5">
                  {topic.reason}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Module Summary Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-text">
            Cohort performance by module
          </h2>
          <div className="flex gap-3 text-xs font-semibold">
            <Link href="/lecturer/modules" prefetch={false} className="text-primary hover:underline inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5" /> Modules
            </Link>
            <Link href="/lecturer/media" prefetch={false} className="text-primary hover:underline inline-flex items-center gap-1">
              <Video className="h-3.5 w-3.5" /> Videos
            </Link>
          </div>
        </div>

        {summary.length === 0 ? (
          <EmptyState
            title="No module performance data yet"
            hint="Create a course and have students enroll and complete lessons or quizzes."
          />
        ) : (
          <div className="rounded-3xl border border-border bg-surface overflow-hidden">
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="lecturer-summary-caption"
              className="table-wrapper"
            >
              <table className="ebma-table ebma-table-responsive text-sm">
                <caption id="lecturer-summary-caption" className="visually-hidden">
                  Module averages and completion rates for enrolled students
                </caption>
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Module
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Avg Quiz Score
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Completion Rate
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {summary.map((row) => (
                    <tr key={row.moduleId} className="hover:bg-surface-alt/40">
                      <th
                        scope="row"
                        className="px-5 py-3.5 font-semibold text-text text-left"
                      >
                        <span className="font-mono-code text-xs text-primary mr-2">
                          {row.moduleId}
                        </span>
                        {row.moduleTitle}
                      </th>
                      <td data-label="Avg Quiz Score" className="px-5 py-3.5 font-mono-code">
                        {row.avgScore}%
                      </td>
                      <td data-label="Completion Rate" className="px-5 py-3.5 min-w-[160px]">
                        <div className="flex items-center gap-3">
                          <ProgressBar value={row.completionRate / 100} />
                          <span className="font-mono-code text-xs font-semibold w-12 text-right">
                            {row.completionRate}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/lecturer/students"
          prefetch={false}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-fg hover:opacity-95"
        >
          <span>View student roster</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/lecturer/courses"
          prefetch={false}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text hover:border-primary"
        >
          Manage courses
        </Link>
      </div>
    </div>
  );
}

export default function LecturerDashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading lecturer overview…" />}>
      <LecturerDashboardContent />
    </Suspense>
  );
}
