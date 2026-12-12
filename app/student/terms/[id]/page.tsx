import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { getTermById, getTermImageUrls, listTerms } from "@/lib/data/queries";
import { EtymologyBreakdown } from "@/components/biology/EtymologyBreakdown";
import { TermImage } from "@/components/biology/TermImage";
import { PageSkeleton } from "@/components/ui/DataState";

async function TermDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, { supabase }] = await Promise.all([
    params,
    requireRole(["student"]),
  ]);

  const [term, allTerms] = await Promise.all([
    getTermById(supabase, id),
    listTerms(supabase),
  ]);

  if (!term) notFound();

  const imgs = getTermImageUrls(term.imageKey);
  const related = term.relatedTermIds
    .map((rid) => allTerms.find((x) => x.id === rid))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div className="space-y-8">
      <Link
        href="/student/terms"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Term Library
      </Link>

      <article className="rounded-3xl border border-border bg-surface p-6 sm:p-8 space-y-6">
        <header className="grid gap-6 md:grid-cols-12 items-start pb-6 border-b border-border">
          <div className="md:col-span-7 space-y-3">
            <span className="inline-flex rounded-full bg-secondary-soft px-3 py-1 text-xs font-semibold text-secondary">
              {term.category}
            </span>
            <h1 className="font-display text-4xl font-bold text-text">
              {term.term}
            </h1>
            {term.pronunciation ? (
              <p className="font-mono-code text-sm text-primary font-medium">
                Pronunciation: /{term.pronunciation}/
              </p>
            ) : null}
            {term.origin ? (
              <p className="text-sm text-text-muted">
                <strong className="text-text">Linguistic origin:</strong>{" "}
                {term.origin}
              </p>
            ) : null}

            <div className="rounded-2xl bg-accent-soft p-4 mt-3">
              <p className="font-mono-code text-[11px] uppercase tracking-wider text-accent font-semibold">
                Literal meaning
              </p>
              <p className="mt-1 text-base font-semibold text-text">
                {term.literalMeaning}
              </p>
            </div>
          </div>

          {term.imageKey ? (
            <div className="md:col-span-5">
              <TermImage
                termName={term.term}
                remoteUrl={imgs.remoteUrl}
                fallbackUrl={imgs.fallbackUrl}
                className="w-full h-64 p-2"
              />
            </div>
          ) : null}
        </header>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-text">
            Word roots breakdown
          </h2>
          <EtymologyBreakdown
            roots={term.roots}
            uncertainEtymology={term.uncertainEtymology}
          />
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-border bg-bg p-5 space-y-2">
            <h2 className="font-display text-lg font-bold text-text">
              Biological definition
            </h2>
            <p className="text-sm leading-relaxed text-text">
              {term.biologicalDefinition}
            </p>
          </section>

          <section className="rounded-2xl border border-border bg-bg p-5 space-y-2">
            <h2 className="font-display text-lg font-bold text-text">
              Relevance to Chordates
            </h2>
            <p className="text-sm leading-relaxed text-text">
              {term.relevance}
            </p>
          </section>
        </div>

        {term.examples.length > 0 ? (
          <section className="space-y-2.5">
            <h2 className="font-display text-lg font-bold text-text">
              Representative organisms & examples
            </h2>
            <div className="flex flex-wrap gap-2">
              {term.examples.map((example) => (
                <span
                  key={example}
                  className="rounded-full border border-border bg-surface-alt px-3.5 py-1.5 text-sm font-medium text-text"
                >
                  {example}
                </span>
              ))}
            </div>
          </section>
        ) : null}

        {related.length > 0 ? (
          <section className="space-y-2.5 pt-4 border-t border-border">
            <h2 className="font-display text-lg font-bold text-text">
              Related terms
            </h2>
            <div className="flex flex-wrap gap-2">
              {related.map((rt) => (
                <Link
                  key={rt.id}
                  href={`/student/terms/${rt.id}`}
                  className="rounded-full border border-border bg-primary-soft px-3.5 py-1.5 text-sm font-semibold text-primary hover:border-primary"
                >
                  {rt.term}
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </div>
  );
}

export default function StudentTermDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading term entry…" />}>
      <TermDetailContent params={params} />
    </Suspense>
  );
}
