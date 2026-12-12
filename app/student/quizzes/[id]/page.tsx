import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { getQuizById, getStudentQuizQuestions } from "@/lib/data/queries";
import { QuizRunnerView } from "@/components/student/QuizRunnerView";
import { EmptyState, PageSkeleton } from "@/components/ui/DataState";

async function QuizRunnerContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, { supabase }] = await Promise.all([
    params,
    requireRole(["student"]),
  ]);

  const [quiz, questions] = await Promise.all([
    getQuizById(supabase, id),
    getStudentQuizQuestions(supabase, id),
  ]);

  if (!quiz) notFound();

  return (
    <div className="space-y-6">
      <Link
        href="/student/quizzes"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Quizzes
      </Link>

      <div>
        <span className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
          {quiz.isGeneralReview ? "General Review" : "Chordata Assessment"}
        </span>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          {quiz.title}
        </h1>
      </div>

      {questions.length === 0 ? (
        <EmptyState
          title="No questions available"
          hint="This quiz does not have any published questions yet."
        />
      ) : (
        <QuizRunnerView quiz={quiz} questions={questions} />
      )}
    </div>
  );
}

export default function StudentQuizRunnerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading quiz…" />}>
      <QuizRunnerContent params={params} />
    </Suspense>
  );
}
