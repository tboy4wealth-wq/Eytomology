import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardCheck } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import {
  listAttemptsForUser,
  listModules,
  listQuizzes,
} from "@/lib/data/queries";
import { EmptyState, PageSkeleton } from "@/components/ui/DataState";

async function QuizListContent() {
  const { supabase, profile } = await requireRole(["student"]);
  const [quizzes, modules, attempts] = await Promise.all([
    listQuizzes(supabase),
    listModules(supabase),
    listAttemptsForUser(supabase, profile.id),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
            Server-Certified Assessments
          </p>
          <h1 className="font-display text-3xl font-bold text-text mt-1">
            Quizzes
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Test your understanding of Chordata taxonomy, anatomy, and word roots.
          </p>
        </div>
        <Link
          href="/student/progress"
          className="text-sm font-semibold text-primary hover:underline"
        >
          View quiz history ({attempts.length}) →
        </Link>
      </div>

      {quizzes.length === 0 ? (
        <EmptyState
          title="No quizzes published yet"
          hint="Published assessments will appear here once enabled by an administrator."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {quizzes.map((quiz) => {
            const mod = modules.find((m) => m.id === quiz.moduleId);
            const quizAttempts = attempts.filter((a) => a.quizId === quiz.id);
            const latest = quizAttempts[0];
            const bestPct =
              quizAttempts.length > 0
                ? Math.max(
                    ...quizAttempts.map((a) =>
                      Math.round((a.score / Math.max(1, a.total)) * 100),
                    ),
                  )
                : null;

            return (
              <Link
                key={quiz.id}
                href={`/student/quizzes/${quiz.id}`}
                className="group rounded-3xl border border-border bg-surface p-6 flex flex-col justify-between gap-4 hover:border-primary transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-primary-soft px-3 py-1 font-mono-code text-xs font-bold text-primary">
                      {mod
                        ? mod.code
                        : quiz.isGeneralReview
                          ? "General Review"
                          : "Assessment"}
                    </span>
                    {bestPct !== null ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          bestPct >= 60
                            ? "bg-primary-soft text-success"
                            : "bg-accent-soft text-warning"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Best: {bestPct}%
                      </span>
                    ) : null}
                  </div>
                  <h2 className="font-display text-xl font-bold text-text group-hover:text-primary transition-colors">
                    {quiz.title}
                  </h2>
                  <p className="text-xs text-text-muted">
                    {mod
                      ? `Linked to ${mod.title}`
                      : quiz.isGeneralReview
                        ? "Covers published Chordata assessment questions"
                        : `${quiz.questionIds.length} questions`}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                  <span className="inline-flex items-center gap-1.5 text-text-muted">
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    {latest
                      ? `Last attempt: ${latest.score}/${latest.total}`
                      : "Not attempted yet"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-primary">
                    Start quiz <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function StudentQuizzesPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading quizzes…" />}>
      <QuizListContent />
    </Suspense>
  );
}
