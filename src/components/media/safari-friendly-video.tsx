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
  /** Override guessed MIME for `<source type>` (helps Safari pick a decoder). */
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
 * HTML5 video tuned for WebKit/iOS: explicit `<source type>`, no placeholder `<track>`,
 * conservative defaults per variant (no modal autoplay; thumbnail uses metadata + preload none friendly defaults).
 *
 * If specific files still fail only on iOS after this layer, inspect codecs with
 * `ffprobe` (video/audio codec and profile) and transcode outliers to H.264 + AAC
 * in MP4 as a pipeline step — not solvable purely in the player.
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
  const resolvedMime = mimeType ?? guessVideoMime(src);
  const sourceType = resolvedMime ?? "video/mp4";

  const defaultPreload = preload ?? (variant === "modal" ? "auto" : "metadata");
  const defaultControls = controls ?? variant === "modal";
  const defaultMuted = muted ?? variant !== "modal";
  const defaultAutoPlay = autoPlay ?? false;
  const defaultPlaysInline = playsInline ?? true;

  return (
    <video
      ref={ref}
      className={className}
      preload={defaultPreload}
      controls={defaultControls}
      muted={defaultMuted}
      autoPlay={defaultAutoPlay}
      playsInline={defaultPlaysInline}
      {...rest}
    >
      <source src={resolvedSrc} type={sourceType} />
      {children}
    </video>
  );
});
