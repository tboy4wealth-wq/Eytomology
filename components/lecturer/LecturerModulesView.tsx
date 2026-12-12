"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, PlusSquare, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { deleteLesson } from "@/lib/data/mutations";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmDialog, EmptyState } from "@/components/ui/DataState";
import type { Lesson, Module } from "@/lib/types/ebma";

export function LecturerModulesView({
  lecturerId,
  modules,
  initialLessons,
}: {
  lecturerId: string;
  modules: Module[];
  initialLessons: Lesson[];
}) {
  const toast = useToast();
  const [lessons, setLessons] = useState<Lesson[]>(initialLessons);
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(
    modules[0]?.id ?? null,
  );
  const [confirmDeleteLesson, setConfirmDeleteLesson] = useState<Lesson | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  const handleDeleteNote = async () => {
    if (!confirmDeleteLesson) return;
    setDeleting(true);
    try {
      const supabase = createClient();
      await deleteLesson(supabase, confirmDeleteLesson.id);
      setLessons((prev) =>
        prev.filter((item) => item.id !== confirmDeleteLesson.id),
      );
      toast.show("Note removed.", "success");
      setConfirmDeleteLesson(null);
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not delete note.",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  if (modules.length === 0) {
    return (
      <EmptyState
        title="No published modules"
        hint="Ask an administrator to publish Chordata curriculum modules."
      />
    );
  }

  return (
    <div className="space-y-4">
      {modules.map((mod) => {
        const modLessons = lessons.filter((l) => l.moduleId === mod.id);
        const expanded = expandedModuleId === mod.id;

        return (
          <section
            key={mod.id}
            className="rounded-3xl border border-border bg-surface p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  setExpandedModuleId(expanded ? null : mod.id)
                }
                aria-expanded={expanded}
                className="text-left space-y-1 flex-1"
              >
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-primary-soft px-2.5 py-0.5 font-mono-code text-xs font-bold text-primary">
                    {mod.code}
                  </span>
                  <span className="text-xs text-text-muted">
                    {modLessons.length} note{modLessons.length === 1 ? "" : "s"}
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-text">
                  {mod.title}
                </h2>
                <p className="text-sm text-text-muted">{mod.overview}</p>
              </button>

              <Link
                href={`/lecturer/notes/new?module=${encodeURIComponent(mod.id)}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-primary bg-primary-soft px-3.5 py-2 text-xs font-bold text-primary hover:bg-primary hover:text-primary-fg transition-colors"
              >
                <PlusSquare className="h-3.5 w-3.5" /> Add note
              </Link>
            </div>

            {expanded ? (
              <div className="pt-4 border-t border-border space-y-4">
                {mod.objectives.length > 0 ? (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-1.5">
                      Module objectives
                    </h3>
                    <ul className="list-disc pl-5 text-sm text-text space-y-1">
                      {mod.objectives.map((obj) => (
                        <li key={obj}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                    Published lessons & lecturer notes
                  </h3>
                  {modLessons.length === 0 ? (
                    <p className="text-sm text-text-muted">
                      No notes in this module yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {modLessons.map((lesson) => {
                        const isMine = lesson.authorId === lecturerId;
                        return (
                          <div
                            key={lesson.id}
                            className="rounded-2xl border border-border bg-bg p-3.5 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <BookOpen className="h-4 w-4 text-primary shrink-0" />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-text truncate">
                                  {lesson.title}
                                </p>
                                <p className="text-xs text-text-muted">
                                  {lesson.sections.length} section
                                  {lesson.sections.length === 1 ? "" : "s"}
                                  {isMine ? " · Authored by you" : ""}
                                </p>
                              </div>
                            </div>

                            {isMine ? (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteLesson(lesson)}
                                aria-label={`Delete note ${lesson.title}`}
                                className="rounded-lg p-2 text-danger hover:bg-danger/10"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </section>
        );
      })}

      <ConfirmDialog
        open={Boolean(confirmDeleteLesson)}
        title="Delete note?"
        description={`Remove "${confirmDeleteLesson?.title}" from this module? Students will no longer see it.`}
        confirmLabel="Delete note"
        destructive
        busy={deleting}
        onConfirm={handleDeleteNote}
        onCancel={() => setConfirmDeleteLesson(null)}
      />
    </div>
  );
}
