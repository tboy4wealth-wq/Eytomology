import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import {
  getQuizById,
  listAllQuizQuestions,
  listModules,
} from "@/lib/data/queries";
import { QuizEditorForm } from "@/components/admin/QuizEditorForm";
import { PageSkeleton } from "@/components/ui/DataState";
import type { Quiz } from "@/lib/types/ebma";

async function QuizEditorContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, { supabase }] = await Promise.all([
    params,
    requireRole(["admin"]),
  ]);

  const isNew = id === "new";
  const [modules, allQuestions, existingQuiz] = await Promise.all([
    listModules(supabase, { includeUnpublished: true }),
    listAllQuizQuestions(supabase),
    isNew ? Promise.resolve(null) : getQuizById(supabase, id),
  ]);

  if (!isNew && !existingQuiz) notFound();

  const initialQuiz: Quiz = existingQuiz ?? {
    id: "",
    title: "",
    questionIds: [],
    isGeneralReview: false,
    isPublished: true,
  };

  return (
    <div className="space-y-6">
      <Link
        href="/admin/content?tab=quizzes"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Content Manager
      </Link>

      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
          {isNew ? "New Assessment" : "Edit Assessment"}
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          {isNew ? "Create Quiz" : initialQuiz.title}
        </h1>
      </div>

      <QuizEditorForm
        initialQuiz={initialQuiz}
        initialQuestions={allQuestions}
        modules={modules}
        isNew={isNew}
      />
    </div>
  );
}

export default function AdminEditQuizPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading quiz editor…" />}>
      <QuizEditorContent params={params} />
    </Suspense>
  );
}
