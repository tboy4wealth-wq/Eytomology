import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BookOpen,
  BookMarked,
  Compass,
  ClipboardCheck,
  ArrowRight,
} from "lucide-react";
import { getAuthenticatedContext } from "@/lib/auth/session";
import { getRoleHomePath } from "@/lib/auth/permissions";
import { InteractiveChordateDiagram } from "@/components/biology/InteractiveChordateDiagram";

async function AuthRedirectCheck() {
  const ctx = await getAuthenticatedContext();
  if (ctx) {
    redirect(getRoleHomePath(ctx.profile.role));
  }
  return null;
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <AuthRedirectCheck />
      </Suspense>

      <div className="min-h-screen specimen-backdrop flex flex-col">
        <header className="border-b border-border bg-surface/90 backdrop-blur">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo.svg"
                alt="EBMA logo"
                className="h-9 w-9 rounded-xl"
              />
              <div>
                <span className="font-display text-lg font-bold text-text">
                  EBMA
                </span>
                <span className="hidden sm:inline font-mono-code text-xs text-text-muted ml-2">
                  Chordata Comparative Anatomy & Etymology
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="rounded-xl border border-border bg-surface-alt px-4 py-2 text-sm font-semibold text-text hover:border-primary"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-fg hover:opacity-95"
              >
                Register
              </Link>
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14">
          <section className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 font-mono-code text-xs font-semibold text-accent">
                Latin chorda · Greek chordē (&ldquo;cord or string&rdquo;)
              </span>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-text leading-[1.12]">
                Discover the word. Understand the chordate.
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-text-muted max-w-2xl">
                An etymology-based multimedia learning platform for pre-service Biology
                teachers and zoology cohorts—connecting classical Greek and Latin word
                roots to anatomical structure, curated media, and server-certified assessments.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-fg hover:opacity-95"
                >
                  <span>Sign in to your workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 text-sm font-semibold text-text hover:border-primary"
                >
                  Create student account
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <BookMarked className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-text">
                      Etymology Lexicon
                    </h2>
                    <p className="text-xs text-text-muted">
                      Morpheme breakdowns, origins, & illustrations
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-soft text-secondary">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-text">
                      Structured Chordata Modules
                    </h2>
                    <p className="text-xs text-text-muted">
                      From Protochordata to Vertebrata & major classes
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:col-span-2 lg:col-span-1">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <ClipboardCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-text">
                      Certified Assessments & Cohorts
                    </h2>
                    <p className="text-xs text-text-muted">
                      Course enrollment, assignment files & lecturer analytics
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2.5">
              <Compass className="h-5 w-5 text-primary" />
              <h2 className="font-display text-2xl font-bold text-text">
                Interactive Specimen Preview: Five Chordate Hallmarks
              </h2>
            </div>
            <InteractiveChordateDiagram showTermLinks={false} />
          </section>
        </main>
      </div>
    </>
  );
}
