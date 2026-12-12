"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { upsertModule } from "@/lib/data/mutations";
import { useToast } from "@/components/ui/ToastProvider";
import type { Module } from "@/lib/types/ebma";

export function ModuleEditorForm({
  initialModule,
  isNew,
}: {
  initialModule: Module;
  isNew: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [mod, setMod] = useState<Module>(initialModule);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mod.title.trim() || !mod.code.trim()) {
      toast.show("Code and title are required.", "error");
      return;
    }
    setSaving(true);
    try {
      const supabase = createClient();
      const payload: Module = mod.id
        ? mod
        : { ...mod, id: `mod-${Date.now()}` };
      await upsertModule(supabase, payload);
      toast.show("Module saved.", "success");
      router.push("/admin/content?tab=modules");
      router.refresh();
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not save module.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-3xl border border-border bg-surface p-6 sm:p-8 space-y-5 max-w-3xl"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="mod-code"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Module code
          </label>
          <input
            id="mod-code"
            type="text"
            required
            value={mod.code}
            onChange={(e) => setMod({ ...mod, code: e.target.value })}
            placeholder="CHD-01"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <div>
          <label
            htmlFor="mod-order"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Display order
          </label>
          <input
            id="mod-order"
            type="number"
            min={0}
            value={mod.order}
            onChange={(e) =>
              setMod({ ...mod, order: Number(e.target.value) || 0 })
            }
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="mod-title"
          className="block text-sm font-medium text-text mb-1.5"
        >
          Module title
        </label>
        <input
          id="mod-title"
          type="text"
          required
          value={mod.title}
          onChange={(e) => setMod({ ...mod, title: e.target.value })}
          className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
        />
      </div>

      <div>
        <label
          htmlFor="mod-overview"
          className="block text-sm font-medium text-text mb-1.5"
        >
          Overview
        </label>
        <textarea
          id="mod-overview"
          rows={3}
          required
          value={mod.overview}
          onChange={(e) => setMod({ ...mod, overview: e.target.value })}
          className="w-full rounded-xl border border-border bg-bg p-3.5 text-sm text-text"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 items-center">
        <div>
          <label
            htmlFor="mod-minutes"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Estimated minutes
          </label>
          <input
            id="mod-minutes"
            type="number"
            min={1}
            value={mod.estimatedMinutes}
            onChange={(e) =>
              setMod({
                ...mod,
                estimatedMinutes: Number(e.target.value) || 20,
              })
            }
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <label className="flex items-center gap-3 pt-5 cursor-pointer">
          <input
            type="checkbox"
            checked={mod.isPublished ?? true}
            onChange={(e) => setMod({ ...mod, isPublished: e.target.checked })}
            className="h-4 w-4 rounded"
          />
          <span className="text-sm font-semibold text-text">
            Published to students
          </span>
        </label>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-text">
            Learning objectives
          </span>
          <button
            type="button"
            onClick={() =>
              setMod({ ...mod, objectives: [...mod.objectives, ""] })
            }
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            <Plus className="h-3.5 w-3.5" /> Add objective
          </button>
        </div>

        {mod.objectives.map((obj, idx) => (
          <div key={idx} className="flex gap-2">
            <input
              type="text"
              aria-label={`Objective ${idx + 1}`}
              value={obj}
              onChange={(e) => {
                const next = [...mod.objectives];
                next[idx] = e.target.value;
                setMod({ ...mod, objectives: next });
              }}
              className="flex-1 rounded-xl border border-border bg-bg px-3.5 py-2 text-sm text-text"
            />
            <button
              type="button"
              onClick={() =>
                setMod({
                  ...mod,
                  objectives: mod.objectives.filter((_, i) => i !== idx),
                })
              }
              aria-label={`Remove objective ${idx + 1}`}
              className="rounded-xl border border-border px-2.5 text-danger hover:bg-danger/10"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-fg hover:opacity-95 disabled:opacity-60"
      >
        {saving ? "Saving…" : isNew ? "Create module" : "Save module"}
      </button>
    </form>
  );
}
