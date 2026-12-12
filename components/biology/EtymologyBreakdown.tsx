import React from "react";
import { AlertTriangle } from "lucide-react";
import type { WordRoot } from "@/lib/types/ebma";

export function EtymologyBreakdown({
  roots,
  uncertainEtymology,
}: {
  roots: WordRoot[];
  uncertainEtymology?: boolean;
}) {
  if (!roots || roots.length === 0) {
    return (
      <p className="text-sm text-text-muted italic">
        No morpheme root breakdown recorded for this entry yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {uncertainEtymology ? (
        <div className="flex items-center gap-2 rounded-xl border border-warning/40 bg-accent-soft px-3.5 py-2.5 text-sm text-warning font-medium">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>Etymology uncertain — verify against authoritative sources.</span>
        </div>
      ) : null}

      <div className="flex flex-wrap items-stretch gap-3">
        {roots.map((root, index) => (
          <React.Fragment key={root.id ?? `${root.part}-${index}`}>
            <div className="min-w-[160px] flex-1 rounded-2xl border border-border bg-surface p-4 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-lg font-bold text-primary">
                  {root.part}
                </span>
                <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono-code text-[11px] font-semibold text-accent">
                  {root.language}
                </span>
              </div>
              <p className="mt-2 text-sm text-text leading-snug">
                {root.meaning}
              </p>
              {root.uncertain ? (
                <p className="mt-1.5 text-xs font-medium text-warning">
                  Uncertain root
                </p>
              ) : null}
            </div>
            {index < roots.length - 1 ? (
              <div
                aria-hidden="true"
                className="hidden sm:flex items-center text-lg font-bold text-text-muted"
              >
                +
              </div>
            ) : null}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
