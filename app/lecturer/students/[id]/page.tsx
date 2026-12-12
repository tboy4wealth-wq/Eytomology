import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ClipboardCheck } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import {
  getStudentSnapshot,
  listModules,
  listQuizzes,
} from "@/lib/data/queries";
import { EmptyState, PageSkeleton, ProgressBar } from "@/components/ui/DataState";

async function StudentSnapshotContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, { supabase }] = await Promise.all([
    params,
    requireRole(["lecturer"]),
  ]);

  const [snapshot, modules, quizzes] = await Promise.all([
    getStudentSnapshot(supabase, id),
    listModules(supabase),
    listQuizzes(supabase, { includeUnpublished: true }),
  ]);

  if (!snapshot) notFound();

  const { profile, progress } = snapshot;
  const attempts = progress.quizAttempts;
  const avg =
    attempts.length === 0
      ? 0
      : Math.round(
          (attempts.reduce(
            (s, a) => s + a.score / Math.max(1, a.total),
            0,
          ) /
            attempts.length) *
            100,
        );

  return (
    <div className="space-y-8">
      <Link
        href="/lecturer/students"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Students
      </Link>

      <div className="rounded-3xl border border-border bg-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
            style={{ backgroundColor: profile.avatarColor }}
          >
            {profile.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-text">
              {profile.name}
            </h1>
            <p className="text-sm text-text-muted">{profile.email || "Student"}</p>
          </div>
        </div>

        <div className="min-w-[200px] space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-text-muted">
            <span>Modules completed</span>
            <span className="font-mono-code text-primary">
              {progress.completedModuleIds.length}/{modules.length}
            </span>
          </div>
          <ProgressBar
            value={
              progress.completedModuleIds.length / Math.max(1, modules.length)
            }
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <span className="text-xs font-semibold uppercase text-text-muted">
            Lessons completed
          </span>
          <p className="font-display text-2xl font-bold text-text mt-1">
            {progress.completedLessonIds.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <span className="text-xs font-semibold uppercase text-text-muted">
            Quiz attempts
          </span>
          <p className="font-display text-2xl font-bold text-text mt-1">
            {attempts.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <span className="text-xs font-semibold uppercase text-text-muted">
            Quiz average
          </span>
          <p className="font-display text-2xl font-bold text-text mt-1">
            {avg}%
          </p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-text">
          Quiz attempts
        </h2>
        {attempts.length === 0 ? (
          <EmptyState
            title="No quiz attempts recorded"
            hint="This student has not submitted any quizzes yet."
          />
        ) : (
          <div className="space-y-2.5">
            {attempts.map((a) => {
              const quiz = quizzes.find((q) => q.id === a.quizId);
              const pct = Math.round((a.score / Math.max(1, a.total)) * 100);
              return (
                <div
                  key={a.id}
                  className="rounded-2xl border border-border bg-surface p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <ClipboardCheck className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold text-sm text-text">
                        {quiz?.title ?? a.quizId}
                      </p>
                      <p className="text-xs text-text-muted">
                        {new Date(a.finishedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono-code text-xs font-bold ${
                      pct >= 60
                        ? "bg-primary-soft text-success"
                        : "bg-accent-soft text-warning"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {a.score}/{a.total} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function LecturerStudentProgressPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading student report…" />}>
      <StudentSnapshotContent params={params} />
    </Suspense>
  );
}
