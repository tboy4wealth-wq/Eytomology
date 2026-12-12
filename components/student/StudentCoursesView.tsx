"use client";

import React, { useState } from "react";
import { CheckCircle2, GraduationCap } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { enrollInCourse } from "@/lib/data/mutations";
import { useToast } from "@/components/ui/ToastProvider";
import { EmptyState } from "@/components/ui/DataState";
import type { ClassCourse } from "@/lib/types/ebma";

export function StudentCoursesView({
  studentId,
  initialCourses,
}: {
  studentId: string;
  initialCourses: ClassCourse[];
}) {
  const toast = useToast();
  const [courses, setCourses] = useState<ClassCourse[]>(initialCourses);
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleEnroll = async (course: ClassCourse) => {
    setBusyId(course.id);
    try {
      const supabase = createClient();
      await enrollInCourse(supabase, course.id, studentId);
      setCourses((prev) =>
        prev.map((c) => (c.id === course.id ? { ...c, isEnrolled: true } : c)),
      );
      toast.show(`Enrolled in ${course.code}.`, "success");
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not join course.",
        "error",
      );
    } finally {
      setBusyId(null);
    }
  };

  if (courses.length === 0) {
    return (
      <EmptyState
        title="No courses available yet"
        hint="Ask your lecturer to create a course section so you can enroll."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => {
        const enrolled = Boolean(course.isEnrolled);
        const busy = busyId === course.id;
        return (
          <div
            key={course.id}
            className={`rounded-3xl border bg-surface p-6 flex flex-col justify-between gap-4 ${
              enrolled ? "border-success/60" : "border-border"
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-secondary-soft px-3 py-1 font-mono-code text-xs font-bold text-secondary">
                  {course.code}
                </span>
                <span className="text-xs text-text-muted">
                  {course.academicSession}
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-text">
                {course.name}
              </h2>
            </div>

            <div className="pt-3 border-t border-border">
              {enrolled ? (
                <div className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary-soft px-4 py-2.5 text-sm font-bold text-success">
                  <CheckCircle2 className="h-4 w-4" /> Enrolled
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleEnroll(course)}
                  disabled={busyId !== null}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-fg hover:opacity-95 disabled:opacity-60"
                >
                  <GraduationCap className="h-4 w-4" />
                  <span>{busy ? "Joining…" : "Join course"}</span>
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
