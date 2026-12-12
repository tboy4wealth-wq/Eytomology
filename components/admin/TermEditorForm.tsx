"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { upsertTerm } from "@/lib/data/mutations";
import { useToast } from "@/components/ui/ToastProvider";
import type { BiologicalTerm } from "@/lib/types/ebma";

export function TermEditorForm({
  initialTerm,
  isNew,
}: {
  initialTerm: BiologicalTerm;
  isNew: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [term, setTerm] = useState<BiologicalTerm>(initialTerm);
  const [examplesText, setExamplesText] = useState(
    initialTerm.examples.join("; "),
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!term.term.trim() || !term.literalMeaning.trim()) {
      toast.show("Term name and literal meaning are required.", "error");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const examples = examplesText
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean);
      const payload: BiologicalTerm = term.id
        ? { ...term, examples }
        : { ...term, id: `EBMA-CH-${Date.now()}`, examples };
      await upsertTerm(supabase, payload);
      toast.show("Biological term saved.", "success");
      router.push("/admin/content?tab=terms");
      router.refresh();
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not save term.",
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
            htmlFor="term-name"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Biological term
          </label>
          <input
            id="term-name"
            type="text"
            required
            value={term.term}
            onChange={(e) => setTerm({ ...term, term: e.target.value })}
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <div>
          <label
            htmlFor="term-category"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Category
          </label>
          <input
            id="term-category"
            type="text"
            required
            value={term.category}
            onChange={(e) => setTerm({ ...term, category: e.target.value })}
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="term-pronunciation"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Pronunciation guide
          </label>
          <input
            id="term-pronunciation"
            type="text"
            value={term.pronunciation ?? ""}
            onChange={(e) =>
              setTerm({ ...term, pronunciation: e.target.value })
            }
            placeholder="kor-DAY-tuh"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <div>
          <label
            htmlFor="term-origin"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Word origin
          </label>
          <input
            id="term-origin"
            type="text"
            value={term.origin ?? ""}
            onChange={(e) => setTerm({ ...term, origin: e.target.value })}
            placeholder="Greek and Latin"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="term-literal"
          className="block text-sm font-medium text-text mb-1.5"
        >
          Literal meaning
        </label>
        <input
          id="term-literal"
          type="text"
          required
          value={term.literalMeaning}
          onChange={(e) => setTerm({ ...term, literalMeaning: e.target.value })}
          className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
        />
      </div>

      <div>
        <label
          htmlFor="term-def"
          className="block text-sm font-medium text-text mb-1.5"
        >
          Biological definition
        </label>
        <textarea
          id="term-def"
          rows={3}
          required
          value={term.biologicalDefinition}
          onChange={(e) =>
            setTerm({ ...term, biologicalDefinition: e.target.value })
          }
          className="w-full rounded-xl border border-border bg-bg p-3.5 text-sm text-text"
        />
      </div>

      <div>
        <label
          htmlFor="term-rel"
          className="block text-sm font-medium text-text mb-1.5"
        >
          Relevance to Chordates
        </label>
        <textarea
          id="term-rel"
          rows={3}
          required
          value={term.relevance}
          onChange={(e) => setTerm({ ...term, relevance: e.target.value })}
          className="w-full rounded-xl border border-border bg-bg p-3.5 text-sm text-text"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="term-examples"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Examples (semicolon-separated)
          </label>
          <input
            id="term-examples"
            type="text"
            value={examplesText}
            onChange={(e) => setExamplesText(e.target.value)}
            placeholder="Lancelets; Tunicates; Vertebrates"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <div>
          <label
            htmlFor="term-image-key"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Illustration storage key
          </label>
          <input
            id="term-image-key"
            type="text"
            value={term.imageKey ?? ""}
            onChange={(e) =>
              setTerm({ ...term, imageKey: e.target.value.trim() || undefined })
            }
            placeholder="EBMA-CH-001.png"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={term.uncertainEtymology}
          onChange={(e) =>
            setTerm({ ...term, uncertainEtymology: e.target.checked })
          }
          className="h-4 w-4 rounded"
        />
        <span className="text-sm font-medium text-text">
          Mark etymology as uncertain
        </span>
      </label>

      <div className="space-y-3 pt-2 border-t border-border">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-text">
            Word roots ({term.roots.length})
          </span>
          <button
            type="button"
            onClick={() =>
              setTerm({
                ...term,
                roots: [
                  ...term.roots,
                  { part: "", language: "Greek", meaning: "" },
                ],
              })
            }
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            <Plus className="h-3.5 w-3.5" /> Add root
          </button>
        </div>

        {term.roots.map((r, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-border bg-bg p-4 grid gap-3 sm:grid-cols-12 items-end"
          >
            <div className="sm:col-span-3">
              <label className="block text-xs text-text-muted mb-1">Part</label>
              <input
                type="text"
                value={r.part}
                onChange={(e) => {
                  const roots = [...term.roots];
                  roots[idx] = { ...r, part: e.target.value };
                  setTerm({ ...term, roots });
                }}
                className="w-full rounded-lg border border-border bg-surface px-2.5 py-2 text-sm text-text"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs text-text-muted mb-1">
                Language
              </label>
              <input
                type="text"
                value={r.language}
                onChange={(e) => {
                  const roots = [...term.roots];
                  roots[idx] = { ...r, language: e.target.value };
                  setTerm({ ...term, roots });
                }}
                className="w-full rounded-lg border border-border bg-surface px-2.5 py-2 text-sm text-text"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block text-xs text-text-muted mb-1">
                Meaning
              </label>
              <input
                type="text"
                value={r.meaning}
                onChange={(e) => {
                  const roots = [...term.roots];
                  roots[idx] = { ...r, meaning: e.target.value };
                  setTerm({ ...term, roots });
                }}
                className="w-full rounded-lg border border-border bg-surface px-2.5 py-2 text-sm text-text"
              />
            </div>
            <div className="sm:col-span-1 flex justify-end">
              <button
                type="button"
                aria-label={`Remove root ${idx + 1}`}
                onClick={() =>
                  setTerm({
                    ...term,
                    roots: term.roots.filter((_, i) => i !== idx),
                  })
                }
                className="rounded-lg p-2 text-danger hover:bg-danger/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-fg hover:opacity-95 disabled:opacity-60"
      >
        {saving ? "Saving…" : isNew ? "Create term" : "Save term"}
      </button>
    </form>
  );
}
