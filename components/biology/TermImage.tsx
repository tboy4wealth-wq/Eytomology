"use client";

import React, { useState } from "react";
import { ImageOff } from "lucide-react";

export function TermImage({
  termName,
  remoteUrl,
  fallbackUrl,
  className = "",
}: {
  termName: string;
  remoteUrl?: string;
  fallbackUrl?: string;
  className?: string;
}) {
  const [useFallback, setUseFallback] = useState(false);
  const [failedBoth, setFailedBoth] = useState(false);

  const src = !useFallback && remoteUrl ? remoteUrl : fallbackUrl;

  if (!src || failedBoth) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-2xl border border-border bg-surface-alt text-text-muted p-6 ${className}`}
      >
        <ImageOff className="h-8 w-8 mb-2" />
        <span className="text-xs font-medium">
          Illustration unavailable for {termName}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`Biological illustration for ${termName}`}
      onError={() => {
        if (!useFallback && remoteUrl && fallbackUrl) {
          setUseFallback(true);
        } else {
          setFailedBoth(true);
        }
      }}
      className={`rounded-2xl border border-border bg-surface object-contain ${className}`}
    />
  );
}
