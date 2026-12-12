"use client";

import React, { useState } from "react";
import { ExternalLink, Film, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { deleteMedia, upsertMedia } from "@/lib/data/mutations";
import { canonicalYouTubeUrl } from "@/lib/utils/youtube";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmDialog, EmptyState } from "@/components/ui/DataState";
import type { MediaResource, MediaType, Module } from "@/lib/types/ebma";

const MEDIA_TYPES: MediaType[] = [
  "video",
  "document",
  "diagram",
  "image",
  "animation",
  "audio",
];

export function AdminMediaView({
  adminId,
  modules,
  initialMedia,
}: {
  adminId: string;
  modules: Module[];
  initialMedia: MediaResource[];
}) {
  const toast = useToast();
  const [media, setMedia] = useState<MediaResource[]>(initialMedia);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<MediaType>("video");
  const [topicModuleId, setTopicModuleId] = useState("");
  const [remoteUrl, setRemoteUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<MediaResource | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.show("Title is required.", "error");
      return;
    }

    let finalUrl = remoteUrl.trim() || undefined;
    if (type === "video" && finalUrl) {
      const yt = canonicalYouTubeUrl(finalUrl);
      if (yt) finalUrl = yt;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const created = await upsertMedia(supabase, {
        id: `m-${Date.now()}`,
        title: title.trim(),
        type,
        topicModuleId: topicModuleId || undefined,
        authorId: adminId,
        remoteUrl: finalUrl,
        caption: caption.trim() || undefined,
        offlineAvailable: false,
      });
      setMedia((prev) => [created, ...prev]);
      setTitle("");
      setRemoteUrl("");
      setCaption("");
      toast.show("Media resource saved.", "success");
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not save media resource.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const supabase = createClient();
      await deleteMedia(supabase, pendingDelete.id);
      setMedia((prev) => prev.filter((item) => item.id !== pendingDelete.id));
      toast.show("Media resource deleted.", "success");
      setPendingDelete(null);
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not delete media.",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      <form
        onSubmit={handleCreate}
        className="lg:col-span-5 rounded-3xl border border-border bg-surface p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Plus className="h-5 w-5 text-primary" />
          <h2 className="font-display text-xl font-bold text-text">
            Add media resource
          </h2>
        </div>

        <div>
          <label
            htmlFor="admin-media-title"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Title
          </label>
          <input
            id="admin-media-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="admin-media-type"
              className="block text-sm font-medium text-text mb-1.5"
            >
              Type
            </label>
            <select
              id="admin-media-type"
              value={type}
              onChange={(e) => setType(e.target.value as MediaType)}
              className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
            >
              {MEDIA_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="admin-media-mod"
              className="block text-sm font-medium text-text mb-1.5"
            >
              Module
            </label>
            <select
              id="admin-media-mod"
              value={topicModuleId}
              onChange={(e) => setTopicModuleId(e.target.value)}
              className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
            >
              <option value="">General</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.code}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="admin-media-url"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Remote URL (YouTube or public URL)
          </label>
          <input
            id="admin-media-url"
            type="url"
            spellCheck={false}
            value={remoteUrl}
            onChange={(e) => setRemoteUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <div>
          <label
            htmlFor="admin-media-caption"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Caption (optional)
          </label>
          <input
            id="admin-media-caption"
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-fg hover:opacity-95 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save media"}
        </button>
      </form>

      <div className="lg:col-span-7 space-y-3">
        <h2 className="font-display text-xl font-bold text-text">
          Media catalog ({media.length})
        </h2>
        {media.length === 0 ? (
          <EmptyState title="No media resources" />
        ) : (
          <div className="space-y-2.5">
            {media.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-border bg-surface p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-surface-alt px-2.5 py-0.5 font-mono-code text-[11px] font-semibold text-text-muted">
                      <Film className="h-3 w-3 text-primary" /> {m.type}
                    </span>
                    {m.topicModuleId ? (
                      <span className="font-mono-code text-[11px] font-bold text-primary">
                        {m.topicModuleId}
                      </span>
                    ) : null}
                  </div>
                  <p className="font-semibold text-sm text-text truncate">
                    {m.title}
                  </p>
                  {m.caption ? (
                    <p className="text-xs text-text-muted truncate">
                      {m.caption}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {m.remoteUrl ? (
                    <a
                      href={m.remoteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${m.title}`}
                      className="rounded-xl border border-border p-1.5 text-primary hover:border-primary"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setPendingDelete(m)}
                    aria-label={`Delete ${m.title}`}
                    className="rounded-xl border border-danger/40 p-1.5 text-danger hover:bg-danger/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete media resource?"
        description={`Remove "${pendingDelete?.title}" from EBMA?`}
        confirmLabel="Delete media"
        destructive
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
