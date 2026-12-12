import { Suspense } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getAuthenticatedContext } from "@/lib/auth/session";
import { getRoleHomePath } from "@/lib/auth/permissions";

async function UnauthorizedActions() {
  const ctx = await getAuthenticatedContext();
  const homeHref = ctx ? getRoleHomePath(ctx.profile.role) : "/login";
  const label = ctx
    ? `Return to ${ctx.profile.role} workspace`
    : "Go to Sign In";

  return (
    <div className="mt-6 flex flex-wrap justify-center gap-3">
      <Link
        href={homeHref}
        className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-fg hover:opacity-95"
      >
        {label}
      </Link>
      {ctx ? (
        <Link
          href="/settings"
          className="rounded-xl border border-border bg-surface-alt px-5 py-2.5 text-sm font-semibold text-text hover:border-primary"
        >
          Account settings
        </Link>
      ) : null}
    </div>
  );
}

export default function UnauthorizedPage() {
  return (
    <main
      id="main-content"
      className="min-h-screen specimen-backdrop flex items-center justify-center p-6"
    >
      <div className="max-w-md w-full rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-danger/10 text-danger">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-text">
          Access restricted
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-text-muted">
          Your signed-in EBMA profile does not have permission to open this route.
          Permissions are enforced on the server and through database Row-Level Security.
        </p>

        <Suspense fallback={null}>
          <UnauthorizedActions />
        </Suspense>
      </div>
    </main>
  );
}
