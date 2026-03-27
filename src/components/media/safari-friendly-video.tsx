"use client";

import { forwardRef, useMemo } from "react";
import type { VideoHTMLAttributes } from "react";

export type SafariFriendlyVideoVariant = "thumbnail" | "inline" | "modal";

export type SafariFriendlyVideoProps = Omit<
  VideoHTMLAttributes<HTMLVideoElement>,
  "src"
> & {
  src: string;
  variant?: SafariFriendlyVideoVariant;
  /** Override MIME for a single `<source type>` (e.g. `File.type` from upload). */
  mimeType?: string;
  /**
   * Media Fragments hash only (e.g. `t=0.001`). Never use a path suffix like `/t=0.001`.
   */
  mediaFragment?: string;
};

export function guessVideoMime(src: string): string | undefined {
  const path = src.split("?")[0].split("#")[0].toLowerCase();
  if (path.endsWith(".mov") || path.endsWith(".qt")) return "video/quicktime";
  if (path.endsWith(".mp4") || path.endsWith(".m4v")) return "video/mp4";
  if (path.endsWith(".webm")) return "video/webm";
  return undefined;
}

function applyMediaFragment(src: string, fragment?: string): string {
  if (!fragment) return src;
  const base = src.split("#")[0];
  return `${base}#${fragment}`;
}

/**
 * HTML5 video tuned for WebKit/iOS: no placeholder `<track>`, conservative defaults
 * (no modal autoplay; thumbnail preloads metadata).
 *
 * **MP4 / WebM / unknown extension:** use `src` on `<video>` only so the browser uses
 * the origin `Content-Type` (avoids `<source type>` mismatches that break loading).
 *
 * **`.mov` / `.qt` without `mimeType`:** many CDNs serve these as `video/mp4`; Chrome
 * often rejects a lone `type="video/quicktime"`. We emit two `<source>`s (mp4 then qt).
 *
 * If specific files still fail only on iOS, inspect codecs with `ffprobe` and transcode
 * outliers to H.264 + AAC in MP4.
 */
export const SafariFriendlyVideo = forwardRef<
  HTMLVideoElement,
  SafariFriendlyVideoProps
>(function SafariFriendlyVideo(
  {
    src,
    variant = "inline",
    mimeType,
    mediaFragment,
    preload,
    controls,
    muted,
    autoPlay,
    playsInline,
    className,
    children,
    ...rest
  },
  ref,
) {
  const resolvedSrc = useMemo(
    () => applyMediaFragment(src, mediaFragment),
    [src, mediaFragment],
  );
  const path = src.split("?")[0].split("#")[0].toLowerCase();
  const isMovLike = path.endsWith(".mov") || path.endsWith(".qt");

  const defaultPreload = preload ?? (variant === "modal" ? "auto" : "metadata");
  const defaultControls = controls ?? variant === "modal";
  const defaultMuted = muted ?? variant !== "modal";
  const defaultAutoPlay = autoPlay ?? false;
  const defaultPlaysInline = playsInline ?? true;

  const useDirectSrcOnVideo = !mimeType && !isMovLike;

  return (
    <video
      ref={ref}
      src={useDirectSrcOnVideo ? resolvedSrc : undefined}
      className={className}
      preload={defaultPreload}
      controls={defaultControls}
      muted={defaultMuted}
      autoPlay={defaultAutoPlay}
      playsInline={defaultPlaysInline}
      {...rest}
    >
      {mimeType ? (
        <source src={resolvedSrc} type={mimeType} />
      ) : isMovLike ? (
        <>
          <source src={resolvedSrc} type="video/mp4" />
          <source src={resolvedSrc} type="video/quicktime" />
        </>
      ) : null}
      {children}
    </video>
  );
});
