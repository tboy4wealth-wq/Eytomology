import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedContext } from "@/lib/auth/session";
import { getRoleHomePath } from "@/lib/auth/permissions";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { PageSkeleton } from "@/components/ui/DataState";

async function RegisterGate() {
  const ctx = await getAuthenticatedContext();
  if (ctx) {
    redirect(getRoleHomePath(ctx.profile.role));
  }
  return <RegisterForm />;
}

export default function RegisterPage() {
  return (
    <main
      id="main-content"
      className="min-h-screen specimen-backdrop flex items-center justify-center p-4 sm:p-6"
    >
      <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline mb-5"
        >
          ← Back to Sign In
        </Link>

        <h1 className="font-display text-2xl font-bold text-text">
          Create a student account
        </h1>
        <p className="mt-1 text-sm text-text-muted mb-6">
          Designed for pre-service Biology teachers studying phylum Chordata.
        </p>

        <Suspense fallback={<PageSkeleton label="Loading registration…" />}>
          <RegisterGate />
        </Suspense>
      </div>
    </main>
  );
}
