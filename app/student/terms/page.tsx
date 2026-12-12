import { Suspense } from "react";
import { requireRole } from "@/lib/auth/session";
import { getTermImageUrls, listTerms } from "@/lib/data/queries";
import { TermLibraryView } from "@/components/student/TermLibraryView";
import { PageSkeleton } from "@/components/ui/DataState";

async function TermLibraryContent() {
  const { supabase } = await requireRole(["student"]);
  const terms = await listTerms(supabase);

  const imageUrlsById = Object.fromEntries(
    terms.map((t) => [t.id, getTermImageUrls(t.imageKey)]),
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-accent font-semibold">
          Classical Etymology Lexicon
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          Biological Term Library
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Explore Latin and Greek roots, literal translations, chordate relevance, and specimen illustrations.
        </p>
      </div>

      <TermLibraryView terms={terms} imageUrlsById={imageUrlsById} />
    </div>
  );
}

export default function StudentTermsPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading term library…" />}>
      <TermLibraryContent />
    </Suspense>
  );
}
