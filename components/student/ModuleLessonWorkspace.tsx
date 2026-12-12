"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  Film,
  Compass,
  ClipboardCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { markLessonComplete, setLastVisited } from "@/lib/data/mutations";
import { useToast } from "@/components/ui/ToastProvider";
import type {
  BiologicalTerm,
  Lesson,
  MediaResource,
  Module,
  Quiz,
} from "@/lib/types/ebma";

function renderFormattedBody(body: string, terms: BiologicalTerm[]) {
  const chunks = body.split(/(\{term:[^}]+\})/);
  return chunks.map((chunk, idx) => {
    const match = chunk.match(/^\{term:([^}]+)\}$/);
    if (!match) {
      return <React.Fragment key={idx}>{chunk}</React.Fragment>;
    }
    const termId = match[1];
    const found = terms.find((t) => t.id === termId);
    return (
      <Link
        key={idx}
        href={`/student/terms/${termId}`}
        className="font-semibold text-primary underline decoration-primary/50 underline-offset-2 hover:decoration-primary"
      >
        {found?.term ?? termId}
      </Link>
    );
  });
}

export function ModuleLessonWorkspace({
  userId,
  mod,
  lessons,
  terms,
  mediaMap,
  moduleQuiz,
  initialCompletedLessonIds,
  initialCompletedModuleIds,
  initialLessonId,
}: {
  userId: string;
  mod: Module;
  lessons: Lesson[];
  terms: BiologicalTerm[];
  mediaMap: Record<string, MediaResource>;
  moduleQuiz?: Quiz;
  initialCompletedLessonIds: string[];
  initialCompletedModuleIds: string[];
  initialLessonId?: string;
}) {
  const toast = useToast();
  const [activeLessonId, setActiveLessonId] = useState<string | undefined>(
    initialLessonId && lessons.some((l) => l.id === initialLessonId)
      ? initialLessonId
      : lessons[0]?.id,
  );
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(
    initialCompletedLessonIds,
  );
  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>(
    initialCompletedModuleIds,
  );
  const [marking, setMarking] = useState(false);

  const activeLesson = lessons.find((l) => l.id === activeLessonId);
  const isLessonDone = activeLesson
    ? completedLessonIds.includes(activeLesson.id)
    : false;
  const isModuleDone = completedModuleIds.includes(mod.id);

  useEffect(() => {
    if (!activeLessonId) return;
    const supabase = createClient();
    void setLastVisited(supabase, userId, activeLessonId, mod.id).catch(
      () => undefined,
    );
  }, [activeLessonId, mod.id, userId]);

  const handleComplete = async () => {
    if (!activeLesson || isLessonDone) return;
    setMarking(true);
    try {
      const supabase = createClient();
      const result = await markLessonComplete(
        supabase,
        userId,
        activeLesson.id,
        mod.id,
      );
      setCompletedLessonIds(result.completedLessonIds);
      setCompletedModuleIds(result.completedModuleIds);
      toast.show(
        result.moduleJustCompleted
          ? "Lesson and module completed!"
          : "Lesson marked complete.",
        "success",
      );
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not save lesson progress.",
        "error",
      );
    } finally {
      setMarking(false);
    }
  };

  if (lessons.length === 0) {
    return (
      <div className="rounded-3xl border border-border bg-surface p-8 text-center">
        <BookOpen className="h-8 w-8 text-text-muted mx-auto mb-3" />
        <h2 className="font-display text-xl font-bold text-text">
          No lessons published in this module yet
        </h2>
        <p className="text-sm text-text-muted mt-1.5 max-w-md mx-auto">
          Check the module multimedia resources or check back once your lecturer
          publishes study notes.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* Lesson Selector & Module Actions Sidebar */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="rounded-3xl border border-border bg-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-text">
              Lessons ({lessons.length})
            </h2>
            {isModuleDone ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-success">
                <CheckCircle2 className="h-3.5 w-3.5" /> Module done
              </span>
            ) : null}
          </div>

          <div className="space-y-2">
            {lessons.map((lesson, idx) => {
              const selected = lesson.id === activeLesson?.id;
              const done = completedLessonIds.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonId(lesson.id)}
                  aria-current={selected ? "true" : undefined}
                  className={`w-full flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors ${
                    selected
                      ? "border-primary bg-primary-soft text-text font-semibold"
                      : "border-border bg-bg hover:bg-surface-alt text-text"
                  }`}
                >
                  <span className="font-mono-code text-xs font-bold text-primary shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm flex-1 leading-snug">
                    {lesson.title}
                  </span>
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-surface p-5 space-y-2.5">
          <h3 className="font-display text-base font-bold text-text">
            Module companions
          </h3>
          <Link
            href={`/student/multimedia?module=${encodeURIComponent(mod.id)}`}
            className="flex items-center gap-2.5 rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm font-medium text-text hover:border-primary"
          >
            <Film className="h-4 w-4 text-primary" />
            <span>Module videos & PDF files</span>
          </Link>
          <Link
            href="/student/diagram"
            className="flex items-center gap-2.5 rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm font-medium text-text hover:border-primary"
          >
            <Compass className="h-4 w-4 text-accent" />
            <span>Interactive chordate plate</span>
          </Link>
          {moduleQuiz ? (
            <Link
              href={`/student/quizzes/${moduleQuiz.id}`}
              className="flex items-center gap-2.5 rounded-xl bg-primary px-3.5 py-2.5 text-sm font-bold text-primary-fg hover:opacity-95"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>Take module quiz</span>
            </Link>
          ) : null}
        </div>
      </aside>

      {/* Active Lesson Reader */}
      {activeLesson ? (
        <article className="lg:col-span-8 rounded-3xl border border-border bg-surface p-6 sm:p-8 space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
            <div>
              <span className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
                {mod.code} · Study Material
              </span>
              <h2 className="font-display text-2xl font-bold text-text mt-1">
                {activeLesson.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleComplete}
              disabled={marking || isLessonDone}
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                isLessonDone
                  ? "border border-success/40 bg-primary-soft text-success cursor-default"
                  : "bg-primary text-primary-fg hover:opacity-95 disabled:opacity-60"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {isLessonDone
                  ? "Lesson complete"
                  : marking
                    ? "Saving…"
                    : "Mark lesson complete"}
              </span>
            </button>
          </header>

          <div className="space-y-6">
            {activeLesson.sections.map((section) => (
              <section key={section.id} className="space-y-2.5">
                <h3 className="font-display text-lg font-bold text-text">
                  {section.title}
                </h3>
                <div className="text-[15px] leading-7 text-text whitespace-pre-line">
                  {renderFormattedBody(section.body, terms)}
                </div>

                {section.termIds.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {section.termIds.map((tid) => {
                      const t = terms.find((x) => x.id === tid);
                      return (
                        <Link
                          key={tid}
                          href={`/student/terms/${tid}`}
                          className="rounded-full border border-border bg-surface-alt px-3 py-1 text-xs font-semibold text-primary hover:border-primary"
                        >
                          {t?.term ?? tid}
                        </Link>
                      );
                    })}
                  </div>
                ) : null}

                {section.mediaIds.length > 0 ? (
                  <div className="grid gap-2.5 pt-2">
                    {section.mediaIds.map((mid) => {
                      const item = mediaMap[mid];
                      if (!item) return null;
                      return (
                        <a
                          key={mid}
                          href={item.remoteUrl || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-bg p-3.5 hover:border-primary transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText className="h-5 w-5 text-primary shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-text truncate">
                                {item.title}
                              </p>
                              <p className="text-xs text-text-muted">
                                Attached {item.type}
                              </p>
                            </div>
                          </div>
                          <ExternalLink className="h-4 w-4 text-primary shrink-0" />
                        </a>
                      );
                    })}
                  </div>
                ) : null}
              </section>
            ))}
          </div>
        </article>
      ) : null}
    </div>
  );
}
