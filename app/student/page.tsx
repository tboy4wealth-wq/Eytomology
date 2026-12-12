import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileText,
  Film,
  GraduationCap,
  TrendingUp,
} from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import {
  getLearnerProgress,
  listAssignmentsForStudent,
  listModules,
  listQuizzes,
} from "@/lib/data/queries";
import { PageSkeleton, ProgressBar } from "@/components/ui/DataState";

async function StudentDashboardContent() {
  const { supabase, profile } = await requireRole(["student"]);
  const [progress, modules, quizzes, assignments] = await Promise.all([
    getLearnerProgress(supabase, profile.id),
    listModules(supabase),
    listQuizzes(supabase),
    listAssignmentsForStudent(supabase, profile.id),
  ]);

  const sortedModules = [...modules].sort((a, b) => a.order - b.order);
  const lastModule = sortedModules.find(
    (m) => m.id === progress.lastModuleId,
  );
  const completedCount = progress.completedModuleIds.length;
  const pendingAssignments = assignments.filter((a) => !a.isCompleted);
  const firstName = profile.name.split(" ")[0] || profile.name;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
            Student Field Notebook
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-text mt-1">
            Hello, {firstName}
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Continue exploring chordate morphology and classical word roots.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface px-4 py-3 min-w-[240px]">
          <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-1.5">
            <span>Curriculum completion</span>
            <span className="text-primary font-mono-code">
              {completedCount}/{sortedModules.length} modules
            </span>
          </div>
          <ProgressBar
            value={completedCount / Math.max(1, sortedModules.length)}
            label="Overall curriculum progress"
          />
        </div>
      </div>

      {/* Continue Learning Hero */}
      <section className="rounded-3xl bg-primary text-primary-fg p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="font-mono-code text-xs uppercase tracking-widest opacity-85">
              {lastModule ? `Resume ${lastModule.code}` : "Start your path"}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              {lastModule ? lastModule.title : "Begin the Chordata Learning Path"}
            </h2>
            <p className="text-sm opacity-90 leading-relaxed">
              {lastModule
                ? lastModule.overview
                : "Start with Unit 1: Introduction to Chordata and discover the five defining chordate hallmarks."}
            </p>
          </div>
          <Link
            href={
              lastModule
                ? `/student/modules/${lastModule.id}`
                : "/student/modules"
            }
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-surface text-text px-5 py-3 text-sm font-bold hover:opacity-95 shadow-xs"
          >
            <span>{lastModule ? "Open module" : "Explore modules"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Quick Actions */}
      <section aria-labelledby="quick-actions-heading" className="space-y-3">
        <h2
          id="quick-actions-heading"
          className="font-display text-xl font-bold text-text"
        >
          Study tools
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: "/student/terms",
              title: "Term Library",
              desc: "Search Greek/Latin roots & illustrations",
              icon: BookMarked,
              tone: "bg-accent-soft text-accent",
            },
            {
              href: "/student/quizzes",
              title: "Take a Quiz",
              desc: `${quizzes.length} available assessment${quizzes.length === 1 ? "" : "s"}`,
              icon: ClipboardCheck,
              tone: "bg-primary-soft text-primary",
            },
            {
              href: "/student/assignments",
              title: "Class Assignments",
              desc: `${pendingAssignments.length} pending item${pendingAssignments.length === 1 ? "" : "s"}`,
              icon: FileText,
              tone: "bg-secondary-soft text-secondary",
            },
            {
              href: "/student/multimedia",
              title: "Multimedia Library",
              desc: "Curated videos & unit PDF plates",
              icon: Film,
              tone: "bg-primary-soft text-primary",
            },
            {
              href: "/student/diagram",
              title: "Interactive Chordate Plate",
              desc: "Inspect the five defining hallmarks",
              icon: Compass,
              tone: "bg-accent-soft text-accent",
            },
            {
              href: "/student/courses",
              title: "Course Registration",
              desc: "Join your lecturer's cohort",
              icon: GraduationCap,
              tone: "bg-secondary-soft text-secondary",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-border bg-surface p-4 flex items-center gap-4 hover:border-primary transition-colors"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm text-text group-hover:text-primary transition-colors">
                    {item.title}
                  </p>
                  <p className="text-xs text-text-muted truncate">{item.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-text-muted group-hover:text-primary shrink-0" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Two-Column Lower Section: Learning Path + Quizzes/Assignments */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-text">
              Learning path
            </h2>
            <Link
              href="/student/modules"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View all {sortedModules.length} →
            </Link>
          </div>
          <div className="space-y-2.5">
            {sortedModules.slice(0, 5).map((m) => {
              const done = progress.completedModuleIds.includes(m.id);
              return (
                <Link
                  key={m.id}
                  href={`/student/modules/${m.id}`}
                  className={`flex items-center gap-4 rounded-2xl border p-4 bg-surface hover:border-primary transition-colors ${
                    done ? "border-success/50" : "border-border"
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-alt font-mono-code text-xs font-bold text-primary">
                    {m.code}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-text truncate">
                      {m.title}
                    </p>
                    <p className="text-xs text-text-muted mt-0.5">
                      ~{m.estimatedMinutes} min ·{" "}
                      {done ? "Completed" : "In curriculum"}
                    </p>
                  </div>
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
                  ) : (
                    <BookOpen className="h-4 w-4 text-text-muted shrink-0" />
                  )}
                </Link>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-text">
                Assessments
              </h2>
              <Link
                href="/student/progress"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <TrendingUp className="h-3.5 w-3.5" />
                History
              </Link>
            </div>
            <div className="space-y-2.5">
              {quizzes.slice(0, 3).map((q) => (
                <Link
                  key={q.id}
                  href={`/student/quizzes/${q.id}`}
                  className="flex items-center justify-between rounded-2xl border border-border bg-surface p-4 hover:border-primary transition-colors"
                >
                  <div>
                    <p className="font-semibold text-sm text-text">{q.title}</p>
                    <p className="text-xs text-text-muted mt-0.5">
                      {q.isGeneralReview
                        ? "Comprehensive review"
                        : q.moduleId
                          ? `Module ${q.moduleId}`
                          : `${q.questionIds.length} questions`}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-primary">Start →</span>
                </Link>
              ))}
              {quizzes.length === 0 ? (
                <p className="text-sm text-text-muted rounded-2xl border border-border bg-surface p-4">
                  No published quizzes available yet.
                </p>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function StudentDashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading student dashboard…" />}>
      <StudentDashboardContent />
    </Suspense>
  );
}
