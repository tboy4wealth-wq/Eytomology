import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import {
  listLessons,
  listModules,
  listQuizzes,
  listTerms,
} from "@/lib/data/queries";
import { AdminContentView } from "@/components/admin/AdminContentView";
import { PageSkeleton } from "@/components/ui/DataState";

async function AdminContentInner({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [query, { supabase }] = await Promise.all([
    searchParams,
    requireRole(["admin"]),
  ]);

  const [modules, lessons, terms, quizzes] = await Promise.all([
    listModules(supabase, { includeUnpublished: true }),
    listLessons(supabase),
    listTerms(supabase),
    listQuizzes(supabase, { includeUnpublished: true }),
  ]);

  const validTabs = ["modules", "lessons", "terms", "quizzes"] as const;
  const initialTab = validTabs.includes(
    query.tab as (typeof validTabs)[number],
  )
    ? (query.tab as (typeof validTabs)[number])
    : "modules";

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
          Curriculum Catalog
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          Content Manager
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Manage Chordata modules, lessons, dictionary terms, and assessments.
        </p>
      </div>

      <AdminContentView
        initialTab={initialTab}
        initialModules={modules}
        initialLessons={lessons}
        initialTerms={terms}
        initialQuizzes={quizzes}
      />
    </div>
  );
}

export default function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading content manager…" />}>
      <AdminContentInner searchParams={searchParams} />
    </Suspense>
  );
}
