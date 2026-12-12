"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, FileText, Paperclip, UploadCloud } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { createAssignmentWithFile } from "@/lib/data/mutations";
import { useToast } from "@/components/ui/ToastProvider";
import { EmptyState } from "@/components/ui/DataState";
import type { Assignment, ClassCourse, Module, Quiz } from "@/lib/types/ebma";

export function LecturerAssignmentsView({
  lecturerId,
  courses,
  modules,
  quizzes,
  initialAssignments,
}: {
  lecturerId: string;
  courses: ClassCourse[];
  modules: Module[];
  quizzes: Quiz[];
  initialAssignments: Assignment[];
}) {
  const toast = useToast();
  const [assignments, setAssignments] =
    useState<Assignment[]>(initialAssignments);
  const [title, setTitle] = useState("");
  const [classId, setClassId] = useState(courses[0]?.id ?? "");
  const [selectedModuleIds, setSelectedModuleIds] = useState<string[]>([]);
  const [selectedQuizIds, setSelectedQuizIds] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const toggleId = (list: string[], id: string) =>
    list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.show("Enter an assignment title.", "error");
      return;
    }
    if (!classId) {
      toast.show("Select a course first.", "error");
      return;
    }
    if (!file) {
      toast.show("Attach an assignment file before publishing.", "error");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const created = await createAssignmentWithFile(supabase, {
        lecturerId,
        classId,
        title,
        moduleIds: selectedModuleIds,
        quizIds: selectedQuizIds,
        dueDate: dueDate || undefined,
        file,
      });
      setAssignments((prev) => [created, ...prev]);
      setTitle("");
      setSelectedModuleIds([]);
      setSelectedQuizIds([]);
      setDueDate("");
      setFile(null);
      toast.show("Assignment published to enrolled students.", "success");
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not create assignment.",
        "error",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      <form
        onSubmit={handleCreate}
        className="lg:col-span-6 rounded-3xl border border-border bg-surface p-6 space-y-4"
      >
        <h2 className="font-display text-xl font-bold text-text">
          Create assignment
        </h2>

        {courses.length === 0 ? (
          <div className="rounded-2xl border border-warning/40 bg-accent-soft p-4 text-sm text-text">
            You need at least one course before publishing assignments.{" "}
            <Link
              href="/lecturer/courses"
              className="font-bold text-primary underline"
            >
              Create a course →
            </Link>
          </div>
        ) : null}

        <div>
          <label
            htmlFor="asg-course"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Course (required)
          </label>
          <select
            id="asg-course"
            required
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="asg-title"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Assignment title (required)
          </label>
          <input
            id="asg-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Week 3: Protochordata Comparative Worksheet"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <div>
          <label
            htmlFor="asg-due"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Due date (optional)
          </label>
          <input
            id="asg-due"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <div className="rounded-2xl border border-dashed border-border bg-bg p-4 space-y-2">
          <label
            htmlFor="asg-file"
            className="flex items-center gap-2 text-sm font-semibold text-text cursor-pointer"
          >
            <UploadCloud className="h-4 w-4 text-primary" />
            <span>Assignment file (required)</span>
          </label>
          <input
            id="asg-file"
            type="file"
            required
            accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block w-full text-xs text-text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-primary-soft file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary"
          />
          {file ? (
            <p className="inline-flex items-center gap-1.5 text-xs text-primary font-medium">
              <Paperclip className="h-3.5 w-3.5" /> {file.name} (
              {(file.size / (1024 * 1024)).toFixed(2)} MB)
            </p>
          ) : (
            <p className="text-xs text-text-muted">
              PDF, Word, PowerPoint, PNG, or JPEG (max 40 MB).
            </p>
          )}
        </div>

        {modules.length > 0 ? (
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Linked modules (optional)
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {modules.map((m) => {
                const active = selectedModuleIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      setSelectedModuleIds((prev) => toggleId(prev, m.id))
                    }
                    aria-pressed={active}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                      active
                        ? "border-primary bg-primary text-primary-fg"
                        : "border-border bg-bg text-text hover:bg-surface-alt"
                    }`}
                  >
                    {m.code}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ) : null}

        {quizzes.length > 0 ? (
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Linked quizzes (optional)
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {quizzes.map((q) => {
                const active = selectedQuizIds.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() =>
                      setSelectedQuizIds((prev) => toggleId(prev, q.id))
                    }
                    aria-pressed={active}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                      active
                        ? "border-secondary bg-secondary text-white"
                        : "border-border bg-bg text-text hover:bg-surface-alt"
                    }`}
                  >
                    {q.title}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ) : null}

        <button
          type="submit"
          disabled={busy || courses.length === 0}
          className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-fg hover:opacity-95 disabled:opacity-50"
        >
          {busy ? "Uploading & publishing…" : "Publish assignment"}
        </button>
      </form>

      <div className="lg:col-span-6 space-y-3">
        <h2 className="font-display text-xl font-bold text-text">
          Published assignments ({assignments.length})
        </h2>
        {assignments.length === 0 ? (
          <EmptyState
            title="No assignments published"
            hint="Use the form to upload an assignment brief and publish it to a course."
          />
        ) : (
          <div className="space-y-3">
            {assignments.map((a) => {
              const course = courses.find((c) => c.id === a.classId);
              return (
                <div
                  key={a.id}
                  className="rounded-2xl border border-border bg-surface p-5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {course ? (
                        <span className="font-mono-code text-[11px] font-bold text-secondary">
                          {course.code}
                        </span>
                      ) : null}
                      <h3 className="font-display text-lg font-bold text-text">
                        {a.title}
                      </h3>
                    </div>
                    <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary capitalize">
                      {a.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs text-text-muted">
                    {a.attachmentName ? (
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5 text-primary" />
                        {a.attachmentName}
                      </span>
                    ) : null}
                    {a.dueDate ? (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Due {new Date(a.dueDate).toLocaleDateString()}
                      </span>
                    ) : null}
                  </div>

                  <p className="text-xs text-text-muted">
                    {a.moduleIds.length} module(s) · {a.quizIds.length} quiz(zes)
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
