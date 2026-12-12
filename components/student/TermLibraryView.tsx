"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Search } from "lucide-react";
import { TermImage } from "@/components/biology/TermImage";
import { EmptyState } from "@/components/ui/DataState";
import type { BiologicalTerm } from "@/lib/types/ebma";

export function TermLibraryView({
  terms,
  imageUrlsById,
}: {
  terms: BiologicalTerm[];
  imageUrlsById: Record<string, { remoteUrl?: string; fallbackUrl?: string }>;
}) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = useMemo(() => {
    const set = new Set(terms.map((t) => t.category).filter(Boolean));
    return ["all", ...Array.from(set).sort()];
  }, [terms]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return terms
      .filter((t) => {
        if (selectedCategory !== "all" && t.category !== selectedCategory) {
          return false;
        }
        if (!needle) return true;
        return (
          t.term.toLowerCase().includes(needle) ||
          (t.origin ?? "").toLowerCase().includes(needle) ||
          t.literalMeaning.toLowerCase().includes(needle) ||
          t.biologicalDefinition.toLowerCase().includes(needle) ||
          t.examples.some((ex) => ex.toLowerCase().includes(needle)) ||
          t.roots.some(
            (r) =>
              r.part.toLowerCase().includes(needle) ||
              r.language.toLowerCase().includes(needle) ||
              r.meaning.toLowerCase().includes(needle),
          )
        );
      })
      .sort((a, b) => a.term.localeCompare(b.term));
  }, [terms, query, selectedCategory]);

  return (
    <div className="space-y-6">
      <search>
        <form
          onSubmit={(e) => e.preventDefault()}
          className="rounded-3xl border border-border bg-surface p-4 sm:p-5 space-y-4"
        >
          <div className="relative">
            <label htmlFor="term-search" className="visually-hidden">
              Search terms, roots, origins, or biological meanings
            </label>
            <Search
              aria-hidden="true"
              className="h-4 w-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
            />
            <input
              id="term-search"
              type="search"
              spellCheck={false}
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search term, Greek/Latin root, literal meaning, or example…"
              className="w-full rounded-xl border border-border bg-bg pl-10 pr-4 py-2.5 text-sm text-text min-h-[44px]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? "border-primary bg-primary text-primary-fg"
                      : "border-border bg-bg text-text hover:bg-surface-alt"
                  }`}
                >
                  {cat === "all" ? `All (${terms.length})` : cat}
                </button>
              );
            })}
          </div>
        </form>
      </search>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching terms"
          hint="Try searching a different biological term, Greek/Latin root, or clear the category filter."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
              }}
              className="rounded-xl border border-border bg-surface-alt px-4 py-2 text-sm font-semibold text-text hover:border-primary"
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => {
            const imgs = imageUrlsById[t.id] ?? {};
            return (
              <Link
                key={t.id}
                href={`/student/terms/${t.id}`}
                className="group rounded-3xl border border-border bg-surface p-5 flex flex-col justify-between gap-4 hover:border-primary transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono-code text-[11px] uppercase tracking-wider text-accent font-semibold">
                        {t.origin || t.category}
                      </span>
                      <h2 className="font-display text-xl font-bold text-text group-hover:text-primary transition-colors mt-0.5">
                        {t.term}
                      </h2>
                      {t.pronunciation ? (
                        <p className="font-mono-code text-xs text-text-muted mt-0.5">
                          /{t.pronunciation}/
                        </p>
                      ) : null}
                    </div>
                    {t.imageKey ? (
                      <TermImage
                        termName={t.term}
                        remoteUrl={imgs.remoteUrl}
                        fallbackUrl={imgs.fallbackUrl}
                        className="h-16 w-16 shrink-0 p-1"
                      />
                    ) : null}
                  </div>

                  <p className="text-sm text-text leading-snug">
                    <span className="font-semibold text-text-muted">Literal: </span>
                    {t.literalMeaning}
                  </p>

                  {t.roots.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {t.roots.map((r, idx) => (
                        <span
                          key={r.id ?? `${r.part}-${idx}`}
                          className="rounded-full bg-surface-alt border border-border px-2.5 py-0.5 font-mono-code text-[11px] text-text"
                        >
                          {r.part}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                  {t.uncertainEtymology ? (
                    <span className="inline-flex items-center gap-1 text-warning font-medium">
                      <AlertTriangle className="h-3.5 w-3.5" /> Uncertain root
                    </span>
                  ) : (
                    <span className="text-text-muted truncate max-w-[180px]">
                      {t.category}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 font-semibold text-primary shrink-0">
                    Inspect <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
