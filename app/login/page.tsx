import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedContext } from "@/lib/auth/session";
import { getRoleHomePath } from "@/lib/auth/permissions";
import { LoginForm } from "@/components/auth/LoginForm";
import { PageSkeleton } from "@/components/ui/DataState";

async function LoginGate({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; next?: string }>;
}) {
  const ctx = await getAuthenticatedContext();
  if (ctx) {
    redirect(getRoleHomePath(ctx.profile.role));
  }

  const params = await searchParams;
  return <LoginForm initialNotice={params.notice} nextPath={params.next} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; next?: string }>;
}) {
  return (
    <main
      id="main-content"
      className="min-h-screen specimen-backdrop flex items-center justify-center p-4 sm:p-6"
    >
      <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <Link href="/" className="inline-flex items-center gap-3 mb-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo.svg"
            alt="EBMA logo"
            className="h-10 w-10 rounded-xl"
          />
          <div>
            <span className="font-display text-xl font-bold text-text block leading-none">
              EBMA
            </span>
            <span className="font-mono-code text-[11px] uppercase tracking-wider text-text-muted">
              Chordata Learning Portal
            </span>
          </div>
        </Link>

        <h1 className="font-display text-2xl font-bold text-text">Sign in</h1>
        <p className="mt-1 text-sm text-text-muted mb-6">
          Choose your account type, then sign in with your registered credentials.
        </p>

        <Suspense fallback={<PageSkeleton label="Loading sign-in form…" />}>
          <LoginGate searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
