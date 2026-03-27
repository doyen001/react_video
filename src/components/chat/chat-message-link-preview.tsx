/* eslint-disable @next/next/no-img-element */
"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SafariFriendlyVideo } from "@/components/media/safari-friendly-video";
import type { ChatMessage } from "@/services/chat/types";
import { cn } from "@/lib/utils";
import { getLinks } from "@/utils/get-links";
import { isImageFile, isPdfFile, isVideoFile } from "@/utils/file-type-utils";
import { getEmbedUrl } from "@/utils/url-transform-utils";
import {
  AlertTriangle,
  ExternalLink,
  FileText,
  Play,
  Video,
} from "lucide-react";
import { useMemo, useState } from "react";

type Props = {
  message: string;
  payload: ChatMessage["payload"];
  titleClassName?: string;
  descriptionClassName?: string;
  siteNameClassName?: string;
};

type Metadata = Partial<{
  link: string;
  title: string;
  description: string;
  image: string;
  icon: string;
  siteName: string;
  isVideo: boolean;
  videoUrl: string;
}>;

function directVideoSrc(metadata: Metadata): string {
  return (metadata.videoUrl ?? metadata.link ?? "").trim();
}

export default function ChatMessageLinkPreview({
  message,
  payload,
  titleClassName,
  descriptionClassName,
  siteNameClassName,
}: Readonly<Props>) {
  const metadata = useMemo(() => {
    const link = getLinks(message)[0];
    return link && payload?.metadata ? payload.metadata : {};
  }, [message, payload]);

  if (metadata.videoUrl && isVideoFile(metadata.videoUrl)) {
    return <DirectVideoPreview metadata={metadata} />;
  }

  if (metadata.isVideo && metadata.videoUrl) {
    if (isVideoFile(metadata.videoUrl)) {
      return <DirectVideoPreview metadata={metadata} />;
    }
    return (
      <ExternalVideoPreview
        metadata={metadata}
        titleClassName={titleClassName}
        descriptionClassName={descriptionClassName}
        siteNameClassName={siteNameClassName}
      />
    );
  }

  if (metadata.link && isVideoFile(metadata.link)) {
    return <DirectVideoPreview metadata={metadata} />;
  }

  if (metadata.link && isPdfFile(metadata.link)) {
    return <PdfPreview metadata={metadata} />;
  }

  const hasPreview =
    metadata.link &&
    (metadata.title ||
      metadata.description ||
      metadata.image ||
      metadata.siteName ||
      isImageFile(metadata.link));

  if (hasPreview) {
    return (
      <a
        href={metadata.link}
        target="_blank"
        rel="noopener noreferrer"
        data-slot="link-preview"
        className="block space-y-2 overflow-hidden rounded-lg bg-gray-300/20"
      >
        <ChatMessageLinkPreviewContents
          metadata={metadata}
          titleClassName={titleClassName}
          descriptionClassName={descriptionClassName}
          siteNameClassName={siteNameClassName}
        />
      </a>
    );
  }

  return null;
}

function ExternalVideoPreview({
  metadata,
  titleClassName,
  descriptionClassName,
  siteNameClassName,
}: Readonly<{
  metadata: Metadata;
  titleClassName?: string;
  descriptionClassName?: string;
  siteNameClassName?: string;
}>) {
  const embedResult = useMemo(
    () => getEmbedUrl(metadata.videoUrl ?? ""),
    [metadata.videoUrl],
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <div
          data-slot="link-preview"
          className="cursor-pointer space-y-2 overflow-hidden rounded-lg bg-gray-300/20 transition-opacity hover:opacity-90"
        >
          <ChatMessageLinkPreviewContents
            metadata={metadata}
            titleClassName={titleClassName}
            descriptionClassName={descriptionClassName}
            siteNameClassName={siteNameClassName}
          />
        </div>
      </DialogTrigger>
      <DialogContent className="aspect-square max-h-[95vh] max-w-5xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-blue-700">
            {metadata.title}
          </DialogTitle>
          <DialogDescription className="max-w-prose hidden">
            {metadata.description ?? "Video preview"}
          </DialogDescription>
        </DialogHeader>
        <div>
          {embedResult.canEmbed && embedResult.embedUrl ? (
            <iframe
              src={embedResult.embedUrl}
              title={metadata.title}
              className="aspect-video w-full rounded-lg"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="flex aspect-video w-full flex-col items-center justify-center space-y-4 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-8">
              <AlertTriangle className="h-12 w-12 text-yellow-500" />
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900">
                  Non-embeddable Video
                </h3>
                <p className="mt-2 text-sm text-gray-600">
                  This {embedResult.platform} video cannot be displayed directly
                  for security reasons.
                </p>
              </div>
              <Button
                onClick={() =>
                  window.open(
                    metadata.videoUrl,
                    "_blank",
                    "noopener,noreferrer",
                  )
                }
                className="flex items-center gap-2"
                umamiEvent="Chat_linkPreview_openExternal_button"
              >
                <ExternalLink className="h-4 w-4" />
                Open on {embedResult.platform}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DirectVideoPreview({ metadata }: Readonly<{ metadata: Metadata }>) {
  const [thumbnailReady, setThumbnailReady] = useState(false);
  const src = directVideoSrc(metadata);
  if (!src) return null;

  return (
    <div className="space-y-2">
      <Dialog>
        <DialogTrigger asChild>
          <div
            className={cn(
              "group relative max-w-80 cursor-pointer overflow-hidden rounded-lg bg-yellow",
            )}
          >
            {!thumbnailReady && (
              <div className="relative flex h-44 w-80 flex-col items-center justify-center gap-2 rounded-lg bg-gray-300 animate-pulse">
                <Video className="h-8 w-8 text-gray-400" />
                <span className="text-sm text-gray-500">Loading video…123</span>
              </div>
            )}
            <SafariFriendlyVideo
              variant="thumbnail"
              src={src}
              preload="metadata"
              muted
              data-testid="video"
              className={cn(
                "object-contain",
                !thumbnailReady && "invisible absolute",
              )}
              onLoadedData={() => setThumbnailReady(true)}
            />
            {thumbnailReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <div className="transform rounded-full bg-white/90 p-3 transition-transform duration-200 group-hover:scale-100">
                  <Play className="h-8 w-8 fill-gray-800 text-gray-800" />
                </div>
              </div>
            )}
          </div>
        </DialogTrigger>
        <DialogContent className={cn("max-h-[95vh] max-w-5xl p-0")}>
          <DialogTitle className="sr-only">
            {metadata.title?.trim() ?? "Video preview"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Video playback
          </DialogDescription>
          <div className="relative flex h-full max-h-[90vh] w-full items-center justify-center rounded-lg border-none bg-neutral-950">
            <SafariFriendlyVideo
              variant="modal"
              src={src}
              className="h-full w-full rounded-lg"
              controls
              playsInline
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PdfPreview({ metadata }: Readonly<{ metadata: Metadata }>) {
  return (
    <div className="space-y-2">
      <Dialog>
        <DialogTrigger asChild>
          <div
            className={cn(
              "relative cursor-pointer overflow-hidden rounded-lg bg-gray-200 p-4 transition-colors hover:bg-gray-300",
            )}
          >
            <div className="flex items-center gap-3">
              <div className="rounded bg-white p-2">
                <FileText className="h-9 w-9 text-red-600" aria-hidden />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">
                  PDF Document
                </p>
                <p className="text-xs text-gray-500">Click to preview</p>
              </div>
            </div>
          </div>
        </DialogTrigger>
        <DialogContent className={cn("max-h-[95vh] max-w-5xl p-0")}>
          <DialogTitle className="sr-only">PDF document preview</DialogTitle>
          <DialogDescription className="sr-only">
            PDF document preview
          </DialogDescription>
          <iframe
            src={metadata.link}
            className="h-[90vh] w-full rounded-lg"
            title="PDF Preview"
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ChatMessageLinkPreviewContents({
  metadata,
  titleClassName,
  descriptionClassName,
  siteNameClassName,
}: Readonly<{
  metadata: Metadata;
  titleClassName?: string;
  descriptionClassName?: string;
  siteNameClassName?: string;
}>) {
  return (
    <>
      <div className="relative">
        {(metadata.image ||
          metadata.icon ||
          isImageFile(metadata.link ?? "")) && (
          <img
            src={metadata.image ?? metadata.icon ?? metadata.link}
            alt={metadata.title ?? "Preview"}
            className="max-h-[320px] w-full bg-gray-50/20 object-contain"
          />
        )}
        {metadata.isVideo &&
          (metadata.icon ? (
            <img
              src={metadata.icon}
              alt={metadata.title ?? "Video"}
              className="absolute bottom-1/2 right-1/2 h-16 translate-x-1/2 translate-y-1/2"
            />
          ) : (
            <div className="absolute bottom-1/2 right-1/2 flex size-16 translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full bg-gray-500/50 backdrop-blur">
              <Play className="h-8 w-8 text-white" />
            </div>
          ))}
      </div>
      <div className="space-y-2 p-2">
        <h2 className={cn("line-clamp-2 font-semibold", titleClassName)}>
          {metadata.title}
        </h2>
        {metadata.description && (
          <p className={cn("line-clamp-5 text-sm", descriptionClassName)}>
            {metadata.description}
          </p>
        )}
        {metadata.siteName && (
          <div className="flex items-center justify-between gap-2">
            <p className={cn("line-clamp-1 text-sm", siteNameClassName)}>
              {metadata.siteName}
            </p>
            {metadata.icon && (
              <img
                src={metadata.icon}
                alt={metadata.title ?? "Icon"}
                className="h-5"
              />
            )}
          </div>
        )}
      </div>
    </>
  );
}
