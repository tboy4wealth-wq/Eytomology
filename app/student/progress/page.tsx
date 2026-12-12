import { Suspense } from "react";
import Link from "next/link";
import { Award, CheckCircle2, ClipboardCheck, TrendingUp } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import {
  deriveAchievements,
  getLearnerProgress,
  listModules,
  listQuizzes,
} from "@/lib/data/queries";
import { EmptyState, PageSkeleton, ProgressBar } from "@/components/ui/DataState";

async function ProgressContent() {
  const { supabase, profile } = await requireRole(["student"]);
  const [progress, modules, quizzes] = await Promise.all([
    getLearnerProgress(supabase, profile.id),
    listModules(supabase),
    listQuizzes(supabase, { includeUnpublished: true }),
  ]);

  const achievements = deriveAchievements(progress, modules.length);
  const attempts = progress.quizAttempts;
  const avgScore =
    attempts.length === 0
      ? 0
      : Math.round(
          (attempts.reduce(
            (sum, a) => sum + a.score / Math.max(1, a.total),
            0,
          ) /
            attempts.length) *
            100,
        );

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
          Learning Record
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          Your Progress & Quiz History
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Synced directly from your verified EBMA account history.
        </p>
      </div>

      {/* Stat Plates */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-border bg-surface p-5 space-y-2">
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Modules complete
            </span>
            <CheckCircle2 className="h-4 w-4 text-primary" />
          </div>
          <p className="font-display text-3xl font-bold text-text">
            {progress.completedModuleIds.length}/{modules.length}
          </p>
          <ProgressBar
            value={
              progress.completedModuleIds.length / Math.max(1, modules.length)
            }
          />
        </div>

        <div className="rounded-3xl border border-border bg-surface p-5 space-y-2">
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Lessons completed
            </span>
            <TrendingUp className="h-4 w-4 text-secondary" />
          </div>
          <p className="font-display text-3xl font-bold text-text">
            {progress.completedLessonIds.length}
          </p>
          <p className="text-xs text-text-muted">Recorded across Chordata units</p>
        </div>

        <div className="rounded-3xl border border-border bg-surface p-5 space-y-2">
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Quiz average
            </span>
            <ClipboardCheck className="h-4 w-4 text-accent" />
          </div>
          <p className="font-display text-3xl font-bold text-text">
            {avgScore}%
          </p>
          <p className="text-xs text-text-muted">
            Across {attempts.length} attempt{attempts.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      {/* Achievements */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-text">
          Achievements
        </h2>
        {achievements.length === 0 ? (
          <EmptyState
            title="No achievements unlocked yet"
            hint="Complete your first module or quiz assessment to earn milestones."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className="rounded-2xl border border-success/40 bg-surface p-4 flex items-start gap-3"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-success">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-text">{ach.title}</p>
                  <p className="text-xs text-text-muted mt-0.5">
                    {ach.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Quiz History */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-text">
          Quiz history
        </h2>
        {attempts.length === 0 ? (
          <EmptyState
            title="No quiz attempts yet"
            hint="Attempt a Chordata assessment to view certified scores here."
            action={
              <Link
                href="/student/quizzes"
                className="inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-fg"
              >
                Browse quizzes
              </Link>
            }
          />
        ) : (
          <div className="rounded-3xl border border-border bg-surface overflow-hidden">
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="quiz-history-caption"
              className="table-wrapper"
            >
              <table className="ebma-table ebma-table-responsive text-sm">
                <caption id="quiz-history-caption" className="visually-hidden">
                  Certified quiz attempt history
                </caption>
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Quiz
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Score
                    </th>
                    <th scope="col" className="px-5 py-3.5 font-semibold">
                      Completed
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {attempts.map((a) => {
                    const quiz = quizzes.find((q) => q.id === a.quizId);
                    const pct = Math.round(
                      (a.score / Math.max(1, a.total)) * 100,
                    );
                    const passed = pct >= 60;
                    return (
                      <tr key={a.id} className="hover:bg-surface-alt/50">
                        <th
                          scope="row"
                          className="px-5 py-3.5 font-semibold text-text text-left"
                        >
                          {quiz?.title ?? a.quizId}
                        </th>
                        <td data-label="Score" className="px-5 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 font-mono-code text-xs font-bold ${
                              passed
                                ? "bg-primary-soft text-success"
                                : "bg-accent-soft text-warning"
                            }`}
                          >
                            {a.score}/{a.total} ({pct}%)
                          </span>
                        </td>
                        <td
                          data-label="Completed"
                          className="px-5 py-3.5 text-text-muted"
                        >
                          {new Date(a.finishedAt).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default function StudentProgressPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading progress…" />}>
      <ProgressContent />
    </Suspense>
  );
}
