import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  ClipboardCheck,
  FileText,
  Film,
  Users,
} from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import {
  listAllUsers,
  listLessons,
  listMedia,
  listModules,
  listQuizzes,
  listTerms,
} from "@/lib/data/queries";
import { PageSkeleton } from "@/components/ui/DataState";

async function AdminDashboardContent() {
  const { supabase } = await requireRole(["admin"]);
  const [modules, lessons, terms, quizzes, media, users] = await Promise.all([
    listModules(supabase, { includeUnpublished: true }),
    listLessons(supabase),
    listTerms(supabase),
    listQuizzes(supabase, { includeUnpublished: true }),
    listMedia(supabase),
    listAllUsers(supabase),
  ]);

  const cards = [
    {
      label: "Modules",
      count: modules.length,
      href: "/admin/content?tab=modules",
      icon: BookOpen,
      tone: "bg-primary-soft text-primary",
    },
    {
      label: "Lessons & Notes",
      count: lessons.length,
      href: "/admin/content?tab=lessons",
      icon: FileText,
      tone: "bg-secondary-soft text-secondary",
    },
    {
      label: "Biological Terms",
      count: terms.length,
      href: "/admin/content?tab=terms",
      icon: BookMarked,
      tone: "bg-accent-soft text-accent",
    },
    {
      label: "Quizzes",
      count: quizzes.length,
      href: "/admin/content?tab=quizzes",
      icon: ClipboardCheck,
      tone: "bg-primary-soft text-primary",
    },
    {
      label: "Media Resources",
      count: media.length,
      href: "/admin/media",
      icon: Film,
      tone: "bg-secondary-soft text-secondary",
    },
    {
      label: "User Accounts",
      count: users.length,
      href: "/admin/users",
      icon: Users,
      tone: "bg-accent-soft text-accent",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono-code text-xs uppercase tracking-wider text-accent font-semibold">
          Administration & Curriculum Control
        </p>
        <h1 className="font-display text-3xl font-bold text-text mt-1">
          Admin Dashboard
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Live counts and direct management for EBMA accounts, curriculum modules, dictionary terms, quizzes, and media.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-3xl border border-border bg-surface p-6 flex flex-col justify-between gap-4 hover:border-primary transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-text-muted">
                  {card.label}
                </span>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <div className="flex items-end justify-between">
                <p className="font-display text-4xl font-bold text-text">
                  {card.count}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
                  Manage <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading admin dashboard…" />}>
      <AdminDashboardContent />
    </Suspense>
  );
}
