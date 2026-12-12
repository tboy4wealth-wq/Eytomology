import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Target } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { getLearnerProgress, listModules } from "@/lib/data/queries";
import { EmptyState, PageSkeleton, ProgressBar } from "@/components/ui/DataState";

async function ModulesContent() {
  const { supabase, profile } = await requireRole(["student"]);
  const [modules, progress] = await Promise.all([
    listModules(supabase),
    getLearnerProgress(supabase, profile.id),
  ]);

  const sorted = [...modules].sort((a, b) => a.order - b.order);
  const completedCount = progress.completedModuleIds.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
            Phylum Chordata Curriculum
          </p>
          <h1 className="font-display text-3xl font-bold text-text mt-1">
            Chordata Learning Path
          </h1>
          <p className="text-sm text-text-muted mt-1">
            {completedCount} of {sorted.length} modules complete
          </p>
        </div>
        <div className="w-full sm:w-64">
          <ProgressBar
            value={completedCount / Math.max(1, sorted.length)}
            label="Module completion"
          />
        </div>
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          title="No published modules"
          hint="An administrator can publish Chordata modules from the Admin Content Manager."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {sorted.map((mod) => {
            const done = progress.completedModuleIds.includes(mod.id);
            const isLast = progress.lastModuleId === mod.id;
            return (
              <Link
                key={mod.id}
                href={`/student/modules/${mod.id}`}
                className={`group rounded-3xl border bg-surface p-6 flex flex-col justify-between gap-4 hover:border-primary transition-colors ${
                  done ? "border-success/60" : "border-border"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-primary-soft px-3 py-1 font-mono-code text-xs font-bold text-primary">
                      {mod.code}
                    </span>
                    {done ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-success">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                      </span>
                    ) : isLast ? (
                      <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                        Last visited
                      </span>
                    ) : null}
                  </div>
                  <h2 className="font-display text-xl font-bold text-text group-hover:text-primary transition-colors">
                    {mod.title}
                  </h2>
                  <p className="text-sm text-text-muted leading-relaxed">
                    {mod.overview}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border text-xs text-text-muted">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />~{mod.estimatedMinutes} min
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Target className="h-3.5 w-3.5" />
                      {mod.objectives.length} objectives
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    Open <ArrowRight className="h-3.5 w-3.5" />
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

export default function StudentModulesPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading modules…" />}>
      <ModulesContent />
    </Suspense>
  );
}
