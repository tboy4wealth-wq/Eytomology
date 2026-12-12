"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Compass,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Play,
  Volume2,
  X,
} from "lucide-react";
import { getYouTubeEmbedUrl } from "@/lib/utils/youtube";
import { EmptyState } from "@/components/ui/DataState";
import type { MediaResource, MediaType, Module } from "@/lib/types/ebma";

const TYPE_LABELS: Record<MediaType, string> = {
  video: "Videos",
  document: "Module notes & PDFs",
  diagram: "Interactive diagrams",
  image: "Images",
  animation: "Animations",
  audio: "Audio",
};

export function MultimediaGalleryView({
  media,
  modules,
  initialModuleFilter = "all",
}: {
  media: MediaResource[];
  modules: Module[];
  initialModuleFilter?: string;
}) {
  const [moduleFilter, setModuleFilter] = useState(initialModuleFilter);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [activeVideo, setActiveVideo] = useState<MediaResource | null>(null);

  const filtered = useMemo(() => {
    return media.filter((item) => {
      if (moduleFilter !== "all" && item.topicModuleId !== moduleFilter) {
        return false;
      }
      if (typeFilter !== "all" && item.type !== typeFilter) {
        return false;
      }
      return true;
    });
  }, [media, moduleFilter, typeFilter]);

  const activeEmbedUrl = activeVideo?.remoteUrl
    ? getYouTubeEmbedUrl(activeVideo.remoteUrl)
    : null;

  return (
    <div className="space-y-6">
      {/* Inline Video Player Panel */}
      {activeVideo ? (
        <section
          aria-label={`Video player: ${activeVideo.title}`}
          className="rounded-3xl border border-primary/50 bg-surface p-5 sm:p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="font-mono-code text-xs uppercase tracking-wider text-primary font-semibold">
                Now Playing
              </span>
              <h2 className="font-display text-xl font-bold text-text">
                {activeVideo.title}
              </h2>
              {activeVideo.caption ? (
                <p className="text-sm text-text-muted mt-0.5">
                  {activeVideo.caption}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setActiveVideo(null)}
              aria-label="Close video player"
              className="rounded-xl border border-border bg-surface-alt p-2 text-text hover:border-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {activeEmbedUrl ? (
            <div className="aspect-video w-full overflow-hidden rounded-2xl border border-border bg-black">
              <iframe
                title={activeVideo.title}
                src={activeEmbedUrl}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          ) : activeVideo.remoteUrl ? (
            <video
              controls
              src={activeVideo.remoteUrl}
              className="w-full max-h-[420px] rounded-2xl border border-border bg-black"
            />
          ) : null}

          {activeVideo.remoteUrl ? (
            <div className="flex justify-end">
              <a
                href={activeVideo.remoteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                Open video in new tab <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Filters */}
      <div className="rounded-3xl border border-border bg-surface p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {["all", "video", "document", "diagram", "image", "audio"].map((t) => {
            const active = typeFilter === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                aria-pressed={active}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-fg"
                    : "border-border bg-bg text-text hover:bg-surface-alt"
                }`}
              >
                {t === "all" ? "All media" : TYPE_LABELS[t as MediaType]}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="media-module-filter"
            className="text-xs font-semibold text-text-muted shrink-0"
          >
            Module:
          </label>
          <select
            id="media-module-filter"
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="rounded-xl border border-border bg-bg px-3 py-2 text-xs font-medium text-text"
          >
            <option value="all">All modules</option>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.code} — {m.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Interactive Plate Banner */}
      <Link
        href="/student/diagram"
        className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-accent-soft px-5 py-4 hover:border-accent transition-colors"
      >
        <div className="flex items-center gap-3">
          <Compass className="h-6 w-6 text-accent shrink-0" />
          <div>
            <p className="font-display font-bold text-text">
              Interactive Generalised Chordate Plate
            </p>
            <p className="text-xs text-text-muted">
              Inspect the five defining chordate structures with clickable etymology annotations.
            </p>
          </div>
        </div>
        <span className="text-xs font-bold text-accent shrink-0">Open →</span>
      </Link>

      {/* Media Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No media resources match these filters"
          hint="Try selecting All modules or another media type."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const mod = modules.find((m) => m.id === item.topicModuleId);
            const isVideo = item.type === "video";
            const isDoc = item.type === "document";
            const Icon = isVideo
              ? Film
              : isDoc
                ? FileText
                : item.type === "audio"
                  ? Volume2
                  : item.type === "diagram"
                    ? Compass
                    : ImageIcon;

            return (
              <div
                key={item.id}
                className="rounded-3xl border border-border bg-surface p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-alt px-2.5 py-0.5 font-mono-code text-[11px] font-semibold text-text-muted">
                      <Icon className="h-3 w-3 text-primary" />
                      {item.type}
                    </span>
                    {mod ? (
                      <span className="font-mono-code text-[11px] font-bold text-primary">
                        {mod.code}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="font-display text-lg font-bold text-text leading-snug">
                    {item.title}
                  </h2>
                  {item.caption ? (
                    <p className="text-xs text-text-muted leading-relaxed">
                      {item.caption}
                    </p>
                  ) : null}
                </div>

                <div className="pt-3 border-t border-border">
                  {isVideo && item.remoteUrl ? (
                    <button
                      type="button"
                      onClick={() => setActiveVideo(item)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-fg hover:opacity-95"
                    >
                      <Play className="h-3.5 w-3.5" /> Watch video
                    </button>
                  ) : item.type === "diagram" ? (
                    <Link
                      href="/student/diagram"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-primary bg-primary-soft px-4 py-2.5 text-xs font-bold text-primary"
                    >
                      Open interactive diagram →
                    </Link>
                  ) : item.remoteUrl ? (
                    <a
                      href={item.remoteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface-alt px-4 py-2.5 text-xs font-bold text-text hover:border-primary"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />{" "}
                      {isDoc ? "Open PDF / document" : "Open resource"}
                    </a>
                  ) : (
                    <span className="text-xs text-text-muted">
                      No external link available
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
