"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Paperclip, UploadCloud } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  deleteMedia,
  uploadNoteDocument,
  upsertLesson,
} from "@/lib/data/mutations";
import { useToast } from "@/components/ui/ToastProvider";
import { EmptyState } from "@/components/ui/DataState";
import type { Module } from "@/lib/types/ebma";

export function LecturerNoteForm({
  lecturerId,
  modules,
  initialModuleId,
}: {
  lecturerId: string;
  modules: Module[];
  initialModuleId?: string;
}) {
  const router = useRouter();
  const toast = useToast();

  const [moduleId, setModuleId] = useState(
    initialModuleId && modules.some((m) => m.id === initialModuleId)
      ? initialModuleId
      : (modules[0]?.id ?? ""),
  );
  const [title, setTitle] = useState("");
  const [sectionTitle, setSectionTitle] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  if (modules.length === 0) {
    return (
      <EmptyState
        title="No modules available"
        hint="Ask an administrator to create and publish modules before publishing notes."
      />
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moduleId || !title.trim() || !sectionTitle.trim() || !body.trim()) {
      toast.show("Select a module and complete all note fields.", "error");
      return;
    }
    if (file && file.size > 40 * 1024 * 1024) {
      toast.show("Choose a document under 40 MB.", "error");
      return;
    }

    setBusy(true);
    const now = Date.now();
    const lessonId = `lesson-${lecturerId}-${now}`;
    let documentId: string | null = null;
    const supabase = createClient();

    try {
      const mediaIds: string[] = [];
      if (file) {
        documentId = `note-doc-${lecturerId}-${now}`;
        await uploadNoteDocument(supabase, {
          id: documentId,
          title: file.name,
          moduleId,
          authorId: lecturerId,
          file,
        });
        mediaIds.push(documentId);
      }

      await upsertLesson(
        supabase,
        {
          id: lessonId,
          moduleId,
          title: title.trim(),
          authorId: lecturerId,
          sections: [
            {
              id: `section-${lecturerId}-${now}`,
              title: sectionTitle.trim(),
              body: body.trim(),
              termIds: [],
              mediaIds,
            },
          ],
        },
        lecturerId,
      );

      toast.show("Note published to EBMA.", "success");
      router.push("/lecturer/modules");
      router.refresh();
    } catch (err) {
      if (documentId) {
        await deleteMedia(supabase, documentId).catch(() => undefined);
      }
      toast.show(
        err instanceof Error ? err.message : "Could not publish note.",
        "error",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-border bg-surface p-6 sm:p-8 space-y-5 max-w-3xl"
    >
      <div>
        <label
          htmlFor="note-module"
          className="block text-sm font-medium text-text mb-1.5"
        >
          Module
        </label>
        <select
          id="note-module"
          required
          value={moduleId}
          onChange={(e) => setModuleId(e.target.value)}
          className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
        >
          {modules.map((m) => (
            <option key={m.id} value={m.id}>
              {m.code} — {m.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="note-title"
          className="block text-sm font-medium text-text mb-1.5"
        >
          Note title
        </label>
        <input
          id="note-title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Comparative Anatomy of the Tunicate Larva"
          className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
        />
      </div>

      <div>
        <label
          htmlFor="note-section-title"
          className="block text-sm font-medium text-text mb-1.5"
        >
          Section heading
        </label>
        <input
          id="note-section-title"
          type="text"
          required
          value={sectionTitle}
          onChange={(e) => setSectionTitle(e.target.value)}
          placeholder="e.g., Key Etymology & Larval Characteristics"
          className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
        />
      </div>

      <div>
        <label
          htmlFor="note-body"
          className="block text-sm font-medium text-text mb-1.5"
        >
          Note content
        </label>
        <textarea
          id="note-body"
          required
          rows={8}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your teaching explanation. You can reference term IDs using {term:EBMA-CH-001}…"
          className="w-full rounded-xl border border-border bg-bg p-3.5 text-sm leading-relaxed text-text"
        />
      </div>

      <div className="rounded-2xl border border-dashed border-border bg-bg p-4 space-y-2">
        <label
          htmlFor="note-document"
          className="flex items-center gap-2 text-sm font-semibold text-text cursor-pointer"
        >
          <UploadCloud className="h-4 w-4 text-primary" />
          <span>Attach supporting document (optional)</span>
        </label>
        <input
          id="note-document"
          type="file"
          accept=".pdf,.doc,.docx,.ppt,.pptx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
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
            PDF, Word, or PowerPoint up to 40 MB.
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={busy}
        className="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-fg hover:opacity-95 disabled:opacity-60"
      >
        {busy ? "Publishing note…" : "Publish note"}
      </button>
    </form>
  );
}
