import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { getTermById } from "@/lib/data/queries";
import { TermEditorForm } from "@/components/admin/TermEditorForm";
import { PageSkeleton } from "@/components/ui/DataState";
import type { BiologicalTerm } from "@/lib/types/ebma";

async function TermEditorContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, { supabase }] = await Promise.all([
    params,
    requireRole(["admin"]),
  ]);

  const isNew = id === "new";
  let initialTerm: BiologicalTerm | null = null;

  if (isNew) {
    initialTerm = {
      id: "",
      term: "",
      roots: [{ part: "", language: "Greek", meaning: "" }],
      literalMeaning: "",
      biologicalDefinition: "",
      relevance: "",
      examples: [],
      category: "Anatomical structure",
      relatedTermIds: [],
      uncertainEtymology: false,
    };
  } else {
    initialTerm = await getTermById(supabase, id);
    if (!initialTerm) notFound();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/content?tab=terms"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Content Manager
      </Link>

      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-accent font-semibold">
          {isNew ? "New Dictionary Entry" : "Edit Dictionary Entry"}
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          {isNew ? "Create Biological Term" : initialTerm.term}
        </h1>
      </div>

      <TermEditorForm initialTerm={initialTerm} isNew={isNew} />
    </div>
  );
}

export default function AdminEditTermPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading term editor…" />}>
      <TermEditorContent params={params} />
    </Suspense>
  );
}
