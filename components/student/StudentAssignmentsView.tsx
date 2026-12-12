"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Paperclip,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  getAssignmentAttachmentSignedUrl,
  submitAssignment,
} from "@/lib/data/mutations";
import { useToast } from "@/components/ui/ToastProvider";
import { EmptyState } from "@/components/ui/DataState";
import type { Assignment, Module, Quiz } from "@/lib/types/ebma";

export function StudentAssignmentsView({
  studentId,
  initialAssignments,
  modules,
  quizzes,
}: {
  studentId: string;
  initialAssignments: Assignment[];
  modules: Module[];
  quizzes: Quiz[];
}) {
  const toast = useToast();
  const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const moduleMap = useMemo(
    () => Object.fromEntries(modules.map((m) => [m.id, m])),
    [modules],
  );
  const quizMap = useMemo(
    () => Object.fromEntries(quizzes.map((q) => [q.id, q])),
    [quizzes],
  );

  const filtered = useMemo(() => {
    return assignments.filter((a) => {
      if (filter === "pending") return !a.isCompleted;
      if (filter === "completed") return Boolean(a.isCompleted);
      return true;
    });
  }, [assignments, filter]);

  const handleOpenAttachment = async (assignment: Assignment) => {
    if (!assignment.attachmentKey) return;
    setDownloadingId(assignment.id);
    try {
      const supabase = createClient();
      const signedUrl = await getAssignmentAttachmentSignedUrl(
        supabase,
        assignment.attachmentKey,
      );
      window.open(signedUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not open attachment.",
        "error",
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSubmit = async (assignmentId: string) => {
    setSubmitting(true);
    try {
      const supabase = createClient();
      await submitAssignment(supabase, assignmentId, studentId, notes);
      setAssignments((prev) =>
        prev.map((a) =>
          a.id === assignmentId
            ? {
                ...a,
                isCompleted: true,
                submissionNotes: notes.trim() || undefined,
                submittedAt: new Date().toISOString(),
              }
            : a,
        ),
      );
      setActiveId(null);
      setNotes("");
      toast.show("Assignment marked as submitted.", "success");
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not submit assignment.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (assignments.length === 0) {
    return (
      <EmptyState
        title="No assignments yet"
        hint="Join your lecturer's course under Courses to receive class assignments."
        action={
          <Link
            href="/student/courses"
            className="inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-fg"
          >
            Browse courses
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "completed"] as const).map((key) => {
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={active}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                active
                  ? "border-primary bg-primary text-primary-fg"
                  : "border-border bg-surface text-text hover:bg-surface-alt"
              }`}
            >
              {key}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={`No ${filter} assignments`}
          hint="Switch filters above to view other assignments."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((a) => {
            const done = Boolean(a.isCompleted);
            return (
              <article
                key={a.id}
                className={`rounded-3xl border bg-surface p-6 space-y-4 ${
                  done ? "border-success/50" : "border-border"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-text">
                      {a.title}
                    </h2>
                    {a.dueDate ? (
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-text-muted">
                        <Calendar className="h-3.5 w-3.5" />
                        Due: {new Date(a.dueDate).toLocaleDateString()}
                      </p>
                    ) : null}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                      done
                        ? "bg-primary-soft text-success"
                        : "bg-accent-soft text-accent"
                    }`}
                  >
                    {done ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                      </>
                    ) : (
                      "Assigned"
                    )}
                  </span>
                </div>

                {a.attachmentKey ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-bg p-3.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Paperclip className="h-4 w-4 text-primary shrink-0" />
                      <span className="text-sm font-medium text-text truncate">
                        {a.attachmentName || "Assignment attachment"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenAttachment(a)}
                      disabled={downloadingId === a.id}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-primary bg-primary-soft px-3.5 py-1.5 text-xs font-bold text-primary hover:bg-primary hover:text-primary-fg transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>
                        {downloadingId === a.id ? "Opening…" : "Download file"}
                      </span>
                    </button>
                  </div>
                ) : null}

                {(a.moduleIds.length > 0 || a.quizIds.length > 0) && (
                  <div className="flex flex-wrap gap-2">
                    {a.moduleIds.map((mid) => {
                      const m = moduleMap[mid];
                      return (
                        <Link
                          key={mid}
                          href={`/student/modules/${mid}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-alt px-3 py-1.5 text-xs font-semibold text-primary hover:border-primary"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>{m ? `${m.code}: ${m.title}` : mid}</span>
                        </Link>
                      );
                    })}
                    {a.quizIds.map((qid) => {
                      const q = quizMap[qid];
                      return (
                        <Link
                          key={qid}
                          href={`/student/quizzes/${qid}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-alt px-3 py-1.5 text-xs font-semibold text-secondary hover:border-secondary"
                        >
                          <ClipboardCheck className="h-3.5 w-3.5" />
                          <span>{q ? q.title : qid}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}

                {done ? (
                  <div className="pt-3 border-t border-border text-xs text-text-muted">
                    Submitted{" "}
                    {a.submittedAt
                      ? `on ${new Date(a.submittedAt).toLocaleString()}`
                      : ""}
                    {a.submissionNotes ? ` — "${a.submissionNotes}"` : ""}
                  </div>
                ) : (
                  <div className="pt-3 border-t border-border">
                    {activeId === a.id ? (
                      <div className="space-y-3">
                        <label
                          htmlFor={`notes-${a.id}`}
                          className="block text-xs font-semibold text-text-muted"
                        >
                          Optional submission note
                        </label>
                        <textarea
                          id={`notes-${a.id}`}
                          rows={2}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Add comments or reflection notes for your lecturer…"
                          className="w-full rounded-xl border border-border bg-bg p-3 text-sm text-text"
                        />
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleSubmit(a.id)}
                            disabled={submitting}
                            className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-fg hover:opacity-95 disabled:opacity-60"
                          >
                            {submitting ? "Submitting…" : "Confirm completion"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveId(null);
                              setNotes("");
                            }}
                            className="rounded-xl border border-border bg-surface-alt px-4 py-2 text-xs font-semibold text-text"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveId(a.id);
                          setNotes("");
                        }}
                        className="rounded-xl border border-primary bg-primary-soft px-4 py-2 text-xs font-bold text-primary hover:bg-primary hover:text-primary-fg transition-colors"
                      >
                        Mark as complete
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
