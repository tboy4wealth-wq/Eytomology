import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { getModuleById } from "@/lib/data/queries";
import { ModuleEditorForm } from "@/components/admin/ModuleEditorForm";
import { PageSkeleton } from "@/components/ui/DataState";
import type { Module } from "@/lib/types/ebma";

async function ModuleEditorContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, { supabase }] = await Promise.all([
    params,
    requireRole(["admin"]),
  ]);

  const isNew = id === "new";
  let initialModule: Module | null = null;

  if (isNew) {
    initialModule = {
      id: "",
      title: "",
      code: "CHD-XX",
      overview: "",
      objectives: [""],
      estimatedMinutes: 20,
      relatedModuleIds: [],
      order: 11,
      isPublished: true,
    };
  } else {
    initialModule = await getModuleById(supabase, id);
    if (!initialModule) notFound();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/content?tab=modules"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Content Manager
      </Link>

      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
          {isNew ? "Create Module" : `Edit ${initialModule.code}`}
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          {isNew ? "New Chordata Module" : initialModule.title}
        </h1>
      </div>

      <ModuleEditorForm initialModule={initialModule} isNew={isNew} />
    </div>
  );
}

export default function AdminEditModulePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton label="Loading module editor…" />}>
      <ModuleEditorContent params={params} />
    </Suspense>
  );
}
