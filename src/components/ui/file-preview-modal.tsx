"use client";

import { SafariFriendlyVideo } from "@/components/media/safari-friendly-video";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { isImageFile, isPdfFile, isVideoFile } from "@/utils/file-type-utils";
import { getEmbedUrl } from "@/utils/url-transform-utils";
import { Download, ExternalLink } from "lucide-react";
import Image from "next/image";
import React, { useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  filePath: string;
  fileName?: string;
};

const EXTERNAL_VIDEO_HOSTNAMES = [
  "youtube.com",
  "youtu.be",
  "vimeo.com",
  "tiktok.com",
  "dailymotion.com",
  "facebook.com",
  "fb.watch",
  "instagram.com",
  "twitter.com",
  "x.com",
];

const OPEN_IN_TAB_ONLY_HOSTNAMES = [
  "drive.google.com",
  "docs.google.com",
  "sheets.google.com",
  "slides.google.com",
  "dropbox.com",
  "1drv.ms",
  "onedrive.live.com",
  "sharepoint.com",
  "notion.so",
  "loom.com",
  "wetransfer.com",
  "we.tl",
];

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function isExternalVideoUrl(url: string): boolean {
  const hostname = getHostname(url);
  return EXTERNAL_VIDEO_HOSTNAMES.some((h) => hostname.includes(h));
}

export function isOpenInTabOnly(url: string): boolean {
  const hostname = getHostname(url);
  return OPEN_IN_TAB_ONLY_HOSTNAMES.some((h) => hostname.includes(h));
}

function EmbedFallback({
  url,
  platform,
}: Readonly<{ url: string; platform: string }>) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center gap-4 px-6 text-center text-gray-500">
      <div className="text-5xl">🎬</div>
      <p className="text-sm font-medium text-gray-700">
        {platform} videos cannot be previewed here.
      </p>
      <a
        href={url}
        target="_blank"
        rel="noreferrer noopener"
        className="inline-flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-200"
      >
        <ExternalLink className="h-4 w-4" />
        Open on {platform}
      </a>
    </div>
  );
}

function OpenInTabFallback({ url }: Readonly<{ url: string }>) {
  const hostname = getHostname(url);
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center gap-4 px-6 text-center text-gray-500">
      <div className="text-5xl">🔗</div>
      <p className="text-sm font-medium text-gray-700">
        This file cannot be previewed or downloaded directly.
      </p>
      <p className="text-xs text-gray-400">{hostname}</p>
      <a
        href={url}
        target="_blank"
        rel="noreferrer noopener"
        className="inline-flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-200"
      >
        <ExternalLink className="h-4 w-4" />
        Open in new tab
      </a>
    </div>
  );
}

function DownloadFallback({
  filePath,
  fileName,
}: Readonly<{ filePath: string; fileName: string }>) {
  const [isDownloading, setIsDownloading] = useState(false);
  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const proxyUrl = `/api/proxy?url=${encodeURIComponent(filePath)}`;
      const res = await fetch(proxyUrl);
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      URL.revokeObjectURL(url);
      a.remove();
    } catch {
      try {
        const a = document.createElement("a");
        a.style.display = "none";
        a.href = filePath;
        a.download = fileName;
        a.target = "_blank";
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch {
        window.open(filePath, "_blank");
      }
    } finally {
      setIsDownloading(false);
    }
  };
  const ext = filePath.split(".").pop()?.toUpperCase() ?? "FILE";
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center gap-4 px-6 text-center text-gray-500">
      <div className="text-5xl">📄</div>
      <p className="text-sm font-medium text-gray-700">
        Preview not available for this file type.
      </p>
      <p className="text-xs text-gray-400">File type: {ext}</p>
      <button
        onClick={handleDownload}
        disabled={isDownloading}
        type="button"
        className="inline-flex items-center gap-2 rounded-lg bg-[#4472CA] px-4 py-2 text-sm text-white transition-colors hover:bg-[#365ca1] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isDownloading ? (
          <>
            <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-white" />
            Downloading…
          </>
        ) : (
          <>
            <Download className="h-4 w-4" />
            Download file
          </>
        )}
      </button>
    </div>
  );
}

export function FilePreviewModal({
  open,
  onClose,
  filePath,
  fileName,
}: Readonly<Props>) {
  const renderPreview = () => {
    if (isOpenInTabOnly(filePath)) {
      return <OpenInTabFallback url={filePath} />;
    }
    if (isImageFile(filePath)) {
      return (
        <div className="relative h-[400px] w-full">
          <Image
            fill
            src={filePath}
            alt={fileName ?? "Preview"}
            className="rounded-lg object-contain"
            sizes="100vw"
          />
        </div>
      );
    }
    if (isExternalVideoUrl(filePath)) {
      const embedData = getEmbedUrl(filePath);
      if (embedData.canEmbed && embedData.embedUrl) {
        return (
          <div className="aspect-video w-full">
            <iframe
              width="100%"
              height="100%"
              src={embedData.embedUrl}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full rounded-lg"
              title={fileName ?? "Video preview"}
            />
          </div>
        );
      }
      return <EmbedFallback url={filePath} platform={embedData.platform} />;
    }
    if (isVideoFile(filePath)) {
      return (
        <SafariFriendlyVideo
          variant="modal"
          src={filePath}
          controls
          playsInline
          className="max-h-[80vh] w-full rounded-lg object-contain"
        />
      );
    }
    if (isPdfFile(filePath)) {
      return (
        <iframe
          src={filePath}
          className="min-h-[70vh] w-full rounded-lg"
          title={fileName ?? "PDF Preview"}
        />
      );
    }
    return (
      <DownloadFallback
        filePath={filePath}
        fileName={fileName ?? filePath.split("/").pop() ?? "download"}
      />
    );
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white p-0">
        <div className="flex shrink-0 items-center justify-between border-b px-5 py-4">
          <DialogTitle className="mr-4 flex-1 truncate text-base leading-snug font-semibold tracking-normal text-gray-900">
            {fileName ?? "Preview"}
          </DialogTitle>
        </div>
        <div className="flex-1 overflow-auto p-4">{renderPreview()}</div>
      </DialogContent>
    </Dialog>
  );
}
