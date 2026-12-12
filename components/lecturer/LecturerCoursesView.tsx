"use client";

import React, { useState } from "react";
import { Plus, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { createCourse } from "@/lib/data/mutations";
import { useToast } from "@/components/ui/ToastProvider";
import { EmptyState } from "@/components/ui/DataState";
import type { ClassCourse } from "@/lib/types/ebma";

export function LecturerCoursesView({
  lecturerId,
  initialCourses,
}: {
  lecturerId: string;
  initialCourses: ClassCourse[];
}) {
  const toast = useToast();
  const [courses, setCourses] = useState<ClassCourse[]>(initialCourses);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [session, setSession] = useState("2026/2027");
  const [busy, setBusy] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim() || !session.trim()) {
      toast.show("Complete course code, name, and academic session.", "error");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const created = await createCourse(supabase, {
        code,
        name,
        lecturerId,
        academicSession: session,
      });
      setCourses((prev) => [created, ...prev]);
      setCode("");
      setName("");
      toast.show("Course created. Students can now enroll.", "success");
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not create course.",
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
        className="lg:col-span-5 rounded-3xl border border-border bg-surface p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Plus className="h-5 w-5 text-primary" />
          <h2 className="font-display text-xl font-bold text-text">
            Create a course
          </h2>
        </div>

        <div>
          <label
            htmlFor="course-code"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Course code
          </label>
          <input
            id="course-code"
            type="text"
            required
            spellCheck={false}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="BIO 301"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <div>
          <label
            htmlFor="course-name"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Course title
          </label>
          <input
            id="course-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Comparative Anatomy of Chordates"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <div>
          <label
            htmlFor="course-session"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Academic session
          </label>
          <input
            id="course-session"
            type="text"
            required
            value={session}
            onChange={(e) => setSession(e.target.value)}
            placeholder="2026/2027"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-fg hover:opacity-95 disabled:opacity-60"
        >
          {busy ? "Creating…" : "Create course"}
        </button>
      </form>

      <div className="lg:col-span-7 space-y-3">
        <h2 className="font-display text-xl font-bold text-text">
          Course roster ({courses.length})
        </h2>
        {courses.length === 0 ? (
          <EmptyState
            title="No courses created yet"
            hint="Create a course on the left so students can enroll and receive assignments."
          />
        ) : (
          <div className="grid gap-3">
            {courses.map((course) => (
              <div
                key={course.id}
                className="rounded-2xl border border-border bg-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-secondary-soft px-2.5 py-0.5 font-mono-code text-xs font-bold text-secondary">
                      {course.code}
                    </span>
                    <span className="text-xs text-text-muted">
                      {course.academicSession}
                    </span>
                  </div>
                  <p className="font-display text-lg font-bold text-text">
                    {course.name}
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 rounded-xl bg-surface-alt px-3.5 py-2 text-xs font-semibold text-text shrink-0">
                  <Users className="h-4 w-4 text-primary" />
                  <span>{course.enrolledCount ?? 0} enrolled</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
