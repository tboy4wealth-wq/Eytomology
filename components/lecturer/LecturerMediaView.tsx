"use client";

import React, { useState } from "react";
import { ExternalLink, Play, Trash2, Video, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { deleteMedia, upsertMedia } from "@/lib/data/mutations";
import { canonicalYouTubeUrl, getYouTubeEmbedUrl } from "@/lib/utils/youtube";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmDialog, EmptyState } from "@/components/ui/DataState";
import type { MediaResource, Module } from "@/lib/types/ebma";

export function LecturerMediaView({
  lecturerId,
  modules,
  initialMedia,
}: {
  lecturerId: string;
  modules: Module[];
  initialMedia: MediaResource[];
}) {
  const toast = useToast();
  const [media, setMedia] = useState<MediaResource[]>(initialMedia);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [moduleId, setModuleId] = useState(modules[0]?.id ?? "");
  const [caption, setCaption] = useState("");
  const [saving, setSaving] = useState(false);
  const [playing, setPlaying] = useState<MediaResource | null>(null);
  const [confirmDeleteItem, setConfirmDeleteItem] =
    useState<MediaResource | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    const canonical = canonicalYouTubeUrl(url);
    if (!canonical) {
      toast.show(
        "Paste a valid YouTube link (youtube.com/watch, youtu.be, Shorts, Live, or Embed).",
        "error",
      );
      return;
    }
    if (!title.trim()) {
      toast.show("Enter a video title.", "error");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const created = await upsertMedia(supabase, {
        id: `media-${lecturerId}-${Date.now()}`,
        title: title.trim(),
        type: "video",
        topicModuleId: moduleId || undefined,
        authorId: lecturerId,
        remoteUrl: canonical,
        caption: caption.trim() || undefined,
        offlineAvailable: false,
      });
      setMedia((prev) => [created, ...prev]);
      setTitle("");
      setUrl("");
      setCaption("");
      toast.show("YouTube video link saved.", "success");
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not save video link.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDeleteItem) return;
    setDeleting(true);
    try {
      const supabase = createClient();
      await deleteMedia(supabase, confirmDeleteItem.id);
      setMedia((prev) =>
        prev.filter((item) => item.id !== confirmDeleteItem.id),
      );
      if (playing?.id === confirmDeleteItem.id) setPlaying(null);
      toast.show("Media item deleted.", "success");
      setConfirmDeleteItem(null);
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not delete media item.",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  const videos = media.filter((m) => m.type === "video");
  const embedUrl = playing?.remoteUrl
    ? getYouTubeEmbedUrl(playing.remoteUrl)
    : null;

  return (
    <div className="space-y-6">
      {playing && embedUrl ? (
        <div className="rounded-3xl border border-primary/50 bg-surface p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-text">
              {playing.title}
            </h2>
            <button
              type="button"
              onClick={() => setPlaying(null)}
              aria-label="Close preview"
              className="rounded-xl border border-border p-1.5 text-text"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="aspect-video w-full overflow-hidden rounded-2xl border border-border bg-black">
            <iframe
              title={playing.title}
              src={embedUrl}
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <form
          onSubmit={handleSaveVideo}
          className="lg:col-span-5 rounded-3xl border border-border bg-surface p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Video className="h-5 w-5 text-primary" />
            <h2 className="font-display text-xl font-bold text-text">
              Add YouTube video
            </h2>
          </div>

          <div>
            <label
              htmlFor="yt-title"
              className="block text-sm font-medium text-text mb-1.5"
            >
              Video title
            </label>
            <input
              id="yt-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Chordate Pharyngeal Slits Explained"
              className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
            />
          </div>

          <div>
            <label
              htmlFor="yt-url"
              className="block text-sm font-medium text-text mb-1.5"
            >
              YouTube URL
            </label>
            <input
              id="yt-url"
              type="url"
              required
              spellCheck={false}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
            />
            <p className="mt-1 text-xs text-text-muted">
              Supports youtube.com, youtu.be, Shorts, Live, and Embed URLs.
            </p>
          </div>

          <div>
            <label
              htmlFor="yt-module"
              className="block text-sm font-medium text-text mb-1.5"
            >
              Topic module
            </label>
            <select
              id="yt-module"
              value={moduleId}
              onChange={(e) => setModuleId(e.target.value)}
              className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
            >
              <option value="">General</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.code} — {m.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="yt-caption"
              className="block text-sm font-medium text-text mb-1.5"
            >
              Caption (optional)
            </label>
            <input
              id="yt-caption"
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Brief study context for students"
              className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-fg hover:opacity-95 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save video link"}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-display text-xl font-bold text-text">
            Video catalog ({videos.length})
          </h2>
          {videos.length === 0 ? (
            <EmptyState
              title="No videos in catalog"
              hint="Paste a YouTube link on the left to share it with students."
            />
          ) : (
            <div className="space-y-2.5">
              {videos.map((v) => {
                const mod = modules.find((m) => m.id === v.topicModuleId);
                const isMine = v.authorId === lecturerId;
                return (
                  <div
                    key={v.id}
                    className="rounded-2xl border border-border bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        {mod ? (
                          <span className="font-mono-code text-[11px] font-bold text-primary">
                            {mod.code}
                          </span>
                        ) : null}
                        {isMine ? (
                          <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-semibold text-primary">
                            Added by you
                          </span>
                        ) : null}
                      </div>
                      <p className="font-semibold text-sm text-text truncate">
                        {v.title}
                      </p>
                      {v.caption ? (
                        <p className="text-xs text-text-muted truncate">
                          {v.caption}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {v.remoteUrl ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setPlaying(v)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-primary-soft px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary hover:text-primary-fg transition-colors"
                          >
                            <Play className="h-3.5 w-3.5" /> Play
                          </button>
                          <a
                            href={v.remoteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${v.title} on YouTube`}
                            className="rounded-xl border border-border p-1.5 text-text-muted hover:text-primary"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </>
                      ) : null}
                      {isMine ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteItem(v)}
                          aria-label={`Delete ${v.title}`}
                          className="rounded-xl p-1.5 text-danger hover:bg-danger/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteItem)}
        title="Delete video link?"
        description={`Remove "${confirmDeleteItem?.title}" from the multimedia catalog?`}
        confirmLabel="Delete video"
        destructive
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDeleteItem(null)}
      />
    </div>
  );
}
