"use client";

import React, { useEffect, useId, useRef } from "react";
import { AlertTriangle, Inbox } from "lucide-react";

export function ProgressBar({
  value,
  label,
}: {
  value: number;
  label?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)));
  return (
    <div className="w-full">
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progress"}
        className="h-2.5 w-full overflow-hidden rounded-full bg-surface-alt border border-border"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function PageSkeleton({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label={label}>
      <div className="space-y-2">
        <div className="h-4 w-28 rounded bg-surface-alt" />
        <div className="h-8 w-64 rounded bg-surface-alt" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 rounded-2xl border border-border bg-surface p-5"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl border border-border bg-surface" />
    </div>
  );
}

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-alt text-text-muted">
        <Inbox className="h-6 w-6" />
      </div>
      <h2 className="mt-4 font-display text-lg font-semibold text-text">
        {title}
      </h2>
      {hint ? (
        <p className="mt-1.5 text-sm text-text-muted max-w-md mx-auto">
          {hint}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-danger/40 bg-surface p-5 flex flex-col sm:flex-row sm:items-center gap-4"
    >
      <div className="flex items-start gap-3 flex-1">
        <AlertTriangle className="h-5 w-5 shrink-0 text-danger mt-0.5" />
        <div>
          <p className="font-semibold text-text">Something went wrong</p>
          <p className="text-sm text-text-muted mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-xl border border-border bg-surface-alt px-4 py-2 text-sm font-semibold text-text hover:border-primary"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onCancel();
    };
    dialog.addEventListener("close", handleClose);

    // Fallback light-dismiss for browsers without closedby="any"
    const handlePointerDown = (e: PointerEvent) => {
      if ("closedBy" in HTMLDialogElement.prototype) return;
      const r = dialog.getBoundingClientRect();
      const outside =
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom;
      if (outside) dialog.close();
    };
    dialog.addEventListener("pointerdown", handlePointerDown);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [onCancel]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div className="p-6 space-y-4">
        <h1 id={titleId} className="font-display text-xl font-bold text-text">
          {title}
        </h1>
        <p className="text-sm leading-relaxed text-text-muted">{description}</p>
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            disabled={busy}
            className="rounded-xl border border-border bg-surface-alt px-4 py-2.5 text-sm font-semibold text-text hover:border-primary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-60 ${
              destructive
                ? "bg-danger hover:opacity-90"
                : "bg-primary text-primary-fg hover:opacity-90"
            }`}
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
