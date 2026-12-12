"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Edit, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  deleteLesson,
  deleteModule,
  deleteQuiz,
  deleteTerm,
} from "@/lib/data/mutations";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmDialog, EmptyState } from "@/components/ui/DataState";
import type { BiologicalTerm, Lesson, Module, Quiz } from "@/lib/types/ebma";

type ContentTab = "modules" | "lessons" | "terms" | "quizzes";

export function AdminContentView({
  initialTab = "modules",
  initialModules,
  initialLessons,
  initialTerms,
  initialQuizzes,
}: {
  initialTab?: ContentTab;
  initialModules: Module[];
  initialLessons: Lesson[];
  initialTerms: BiologicalTerm[];
  initialQuizzes: Quiz[];
}) {
  const toast = useToast();
  const [tab, setTab] = useState<ContentTab>(initialTab);
  const [modules, setModules] = useState(initialModules);
  const [lessons, setLessons] = useState(initialLessons);
  const [terms, setTerms] = useState(initialTerms);
  const [quizzes, setQuizzes] = useState(initialQuizzes);

  const [pendingDelete, setPendingDelete] = useState<{
    kind: ContentTab;
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const supabase = createClient();
      if (pendingDelete.kind === "modules") {
        await deleteModule(supabase, pendingDelete.id);
        setModules((prev) => prev.filter((m) => m.id !== pendingDelete.id));
        setLessons((prev) =>
          prev.filter((l) => l.moduleId !== pendingDelete.id),
        );
      } else if (pendingDelete.kind === "lessons") {
        await deleteLesson(supabase, pendingDelete.id);
        setLessons((prev) => prev.filter((l) => l.id !== pendingDelete.id));
      } else if (pendingDelete.kind === "terms") {
        await deleteTerm(supabase, pendingDelete.id);
        setTerms((prev) => prev.filter((t) => t.id !== pendingDelete.id));
      } else {
        await deleteQuiz(supabase, pendingDelete.id);
        setQuizzes((prev) => prev.filter((q) => q.id !== pendingDelete.id));
      }
      toast.show(`Deleted "${pendingDelete.label}".`, "success");
      setPendingDelete(null);
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not delete item.",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Content categories"
        className="flex flex-wrap gap-2"
      >
        {(
          [
            ["modules", `Modules (${modules.length})`],
            ["lessons", `Lessons (${lessons.length})`],
            ["terms", `Terms (${terms.length})`],
            ["quizzes", `Quizzes (${quizzes.length})`],
          ] as [ContentTab, string][]
        ).map(([key, label]) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(key)}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                active
                  ? "border-primary bg-primary text-primary-fg"
                  : "border-border bg-surface text-text hover:bg-surface-alt"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {tab === "modules" ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Link
              href="/admin/content/modules/new"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg hover:opacity-95"
            >
              <Plus className="h-4 w-4" /> Add module
            </Link>
          </div>
          {modules.length === 0 ? (
            <EmptyState title="No modules" />
          ) : (
            <div className="grid gap-3">
              {modules.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl border border-border bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-code text-xs font-bold text-primary">
                        {m.code}
                      </span>
                      {!m.isPublished ? (
                        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-warning">
                          Draft
                        </span>
                      ) : null}
                    </div>
                    <p className="font-display font-bold text-text">{m.title}</p>
                    <p className="text-xs text-text-muted">{m.overview}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/admin/content/modules/${m.id}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface-alt px-3 py-1.5 text-xs font-semibold text-text hover:border-primary"
                    >
                      <Edit className="h-3.5 w-3.5" /> Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({
                          kind: "modules",
                          id: m.id,
                          label: m.title,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-danger/40 px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {tab === "lessons" ? (
        lessons.length === 0 ? (
          <EmptyState title="No lessons or notes" />
        ) : (
          <div className="grid gap-3">
            {lessons.map((l) => (
              <div
                key={l.id}
                className="rounded-2xl border border-border bg-surface p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <span className="font-mono-code text-xs font-bold text-primary">
                    {l.moduleId}
                  </span>
                  <p className="font-semibold text-text">{l.title}</p>
                  <p className="text-xs text-text-muted">
                    {l.sections.length} section(s)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setPendingDelete({
                      kind: "lessons",
                      id: l.id,
                      label: l.title,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-danger/40 px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger/10"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            ))}
          </div>
        )
      ) : null}

      {tab === "terms" ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Link
              href="/admin/content/terms/new"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg hover:opacity-95"
            >
              <Plus className="h-4 w-4" /> Add term
            </Link>
          </div>
          {terms.length === 0 ? (
            <EmptyState title="No terms" />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {terms.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-border bg-surface p-4 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="font-mono-code text-[11px] text-accent font-semibold">
                      {t.category}
                    </span>
                    <p className="font-display font-bold text-text truncate">
                      {t.term}
                    </p>
                    <p className="text-xs text-text-muted line-clamp-2">
                      {t.literalMeaning}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Link
                      href={`/admin/content/terms/${t.id}`}
                      className="rounded-xl border border-border bg-surface-alt px-2.5 py-1.5 text-xs font-semibold text-text hover:border-primary"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({
                          kind: "terms",
                          id: t.id,
                          label: t.term,
                        })
                      }
                      aria-label={`Delete ${t.term}`}
                      className="rounded-xl border border-danger/40 p-1.5 text-danger hover:bg-danger/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {tab === "quizzes" ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Link
              href="/admin/content/quizzes/new"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg hover:opacity-95"
            >
              <Plus className="h-4 w-4" /> Add quiz
            </Link>
          </div>
          {quizzes.length === 0 ? (
            <EmptyState title="No quizzes" />
          ) : (
            <div className="grid gap-3">
              {quizzes.map((q) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-border bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-code text-xs font-bold text-primary">
                        {q.moduleId || "General"}
                      </span>
                      {!q.isPublished ? (
                        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-warning">
                          Unpublished
                        </span>
                      ) : null}
                    </div>
                    <p className="font-display font-bold text-text">{q.title}</p>
                    <p className="text-xs text-text-muted">
                      {q.questionIds.length} question(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/admin/content/quizzes/${q.id}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface-alt px-3 py-1.5 text-xs font-semibold text-text hover:border-primary"
                    >
                      <Edit className="h-3.5 w-3.5" /> Edit & questions
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({
                          kind: "quizzes",
                          id: q.id,
                          label: q.title,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-danger/40 px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete item?"
        description={`Remove "${pendingDelete?.label}" from the EBMA backend?`}
        confirmLabel="Delete"
        destructive
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
