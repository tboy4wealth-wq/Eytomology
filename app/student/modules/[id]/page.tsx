import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import {
  getLearnerProgress,
  getModuleById,
  listLessons,
  listMedia,
  listModules,
  listQuizzes,
  listTerms,
} from "@/lib/data/queries";
import { ModuleLessonWorkspace } from "@/components/student/ModuleLessonWorkspace";
import { PageSkeleton } from "@/components/ui/DataState";

async function ModuleDetailContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lesson?: string }>;
}) {
  const [{ id }, query, { supabase, profile }] = await Promise.all([
    params,
    searchParams,
    requireRole(["student"]),
  ]);

  const [mod, allModules, lessons, terms, mediaList, quizzes, progress] =
    await Promise.all([
      getModuleById(supabase, id),
      listModules(supabase),
      listLessons(supabase, id),
      listTerms(supabase),
      listMedia(supabase),
      listQuizzes(supabase),
      getLearnerProgress(supabase, profile.id),
    ]);

  if (!mod) notFound();

  const sortedMods = [...allModules].sort((a, b) => a.order - b.order);
  const modIndex = sortedMods.findIndex((m) => m.id === mod.id);
  const prevMod = modIndex > 0 ? sortedMods[modIndex - 1] : null;
  const nextMod =
    modIndex >= 0 && modIndex < sortedMods.length - 1
      ? sortedMods[modIndex + 1]
      : null;

  const moduleQuiz = quizzes.find((q) => q.moduleId === mod.id);
  const mediaMap = Object.fromEntries(mediaList.map((m) => [m.id, m]));
  const related = mod.relatedModuleIds
    .filter((rid) => rid !== mod.id)
    .map((rid) => sortedMods.find((m) => m.id === rid))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Link
          href="/student/modules"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to learning path
        </Link>

        <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-primary-soft px-3 py-1 font-mono-code text-xs font-bold text-primary">
              {mod.code}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted">
              <Clock className="h-3.5 w-3.5" /> ~{mod.estimatedMinutes} min study
            </span>
          </div>

          <h1 className="font-display text-3xl font-bold text-text">
            {mod.title}
          </h1>
          <p className="text-base text-text-muted leading-relaxed">
            {mod.overview}
          </p>

          {mod.objectives.length > 0 ? (
            <div className="pt-3 border-t border-border">
              <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                Learning objectives
              </h2>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {mod.objectives.map((obj) => (
                  <li
                    key={obj}
                    className="flex items-start gap-2 text-sm text-text"
                  >
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      <ModuleLessonWorkspace
        userId={profile.id}
        mod={mod}
        lessons={lessons}
        terms={terms}
        mediaMap={mediaMap}
        moduleQuiz={moduleQuiz}
        initialCompletedLessonIds={progress.completedLessonIds}
        initialCompletedModuleIds={progress.completedModuleIds}
        initialLessonId={query.lesson}
      />

      {/* Related & Prev/Next */}
      <div className="grid gap-4 sm:grid-cols-2 pt-2">
        {prevMod ? (
          <Link
            href={`/student/modules/${prevMod.id}`}
            className="rounded-2xl border border-border bg-surface p-4 hover:border-primary transition-colors"
          >
            <span className="text-xs text-text-muted">← Previous module</span>
            <p className="font-display font-bold text-text mt-1">
              {prevMod.code}: {prevMod.title}
            </p>
          </Link>
        ) : (
          <div />
        )}
        {nextMod ? (
          <Link
            href={`/student/modules/${nextMod.id}`}
            className="rounded-2xl border border-border bg-surface p-4 text-right hover:border-primary transition-colors"
          >
            <span className="text-xs text-text-muted inline-flex items-center gap-1">
              Next module <ArrowRight className="h-3 w-3" />
            </span>
            <p className="font-display font-bold text-text mt-1">
              {nextMod.code}: {nextMod.title}
            </p>
          </Link>
        ) : null}
      </div>

      {related.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold text-text">
            Related modules
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {related.map((rm) => (
              <Link
                key={rm.id}
                href={`/student/modules/${rm.id}`}
                className="rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-text hover:border-primary"
              >
                <span className="font-mono-code text-xs text-primary mr-2">
                  {rm.code}
                </span>
                {rm.title}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default function StudentModuleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lesson?: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading module…" />}>
      <ModuleDetailContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
