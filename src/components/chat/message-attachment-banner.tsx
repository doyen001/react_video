import { ChatAttachmentPreviewDialog } from "@/components/chat/chat-attachment-preview-dialog";
import { SafariFriendlyVideo } from "@/components/media/safari-friendly-video";
import { useGetCurrentUserQuery } from "@/services/account/api";
import { cn, formatBytes } from "@/lib/utils";
import { getFileExtensionIcon } from "@/utils/get-file-extension-icon";
import { isImageFile, isPdfFile, isVideoFile } from "@/utils/file-type-utils";
import { FileText, Play, Video } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

type Props = {
  attachment: {
    id: string;
    name: string;
    path: string;
    type: string;
    size: number;
  };
  containerClassName?: string;
  attachmentNameClassName?: string;
  metadataClassName?: string;
  sender: {
    id: string;
    firstname: string;
    lastname: string;
  };
};

export default function MessageAttachmentBanner({
  attachment,
  sender,
}: Readonly<Props>) {
  const { data } = useGetCurrentUserQuery();
  const [thumbnailReady, setThumbnailReady] = useState(false);
  const ownerDialogTone = cn({
    "border-gray-300 bg-gray-200 text-gray-900 shadow-none": sender.id === data?.id,
  });

  if (
    attachment.type === "image" ||
    (attachment.type === "other" &&
      getFileExtensionIcon(attachment.path).extension === "heic") ||
    isImageFile(attachment.path)
  ) {
    return (
      <ChatAttachmentPreviewDialog
        title={attachment.name}
        contentClassName={cn(
          "aspect-square max-h-[95vh] max-w-[min(100vw-2rem,36rem)]",
          ownerDialogTone,
        )}
        bodyClassName="relative flex min-h-[240px] flex-1 p-0"
        trigger={
          <div
            className={cn(
              "relative aspect-square w-80 cursor-pointer overflow-hidden rounded-lg bg-background shadow",
              {
                "bg-gray-200 shadow-none": sender.id === data?.id,
              },
            )}
          >
            <Image
              fill
              src={attachment.path}
              alt={attachment.name}
              className="object-contain"
            />
          </div>
        }
      >
        <div className="relative h-full min-h-[50vh] w-full">
          <Image
            fill
            src={attachment.path}
            alt={attachment.name}
            className="object-contain"
          />
        </div>
      </ChatAttachmentPreviewDialog>
    );
  }

  if (attachment.type === "video" || isVideoFile(attachment.path)) {
    return (
      <ChatAttachmentPreviewDialog
        title={attachment.name}
        contentClassName={cn(
          "max-w-xs @sm:max-w-sm @md:max-w-md @lg:max-w-lg @xl:max-w-xl @2xl:max-w-2xl",
          ownerDialogTone,
        )}
        bodyClassName="p-0"
        trigger={
          <div
            className={cn(
              "group relative aspect-video w-80 cursor-pointer overflow-hidden rounded-lg bg-background",
              {
                "bg-gray-200": sender.id === data?.id,
              },
            )}
          >
            {!thumbnailReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 animate-pulse rounded-lg bg-gray-300">
                <Video className="h-8 w-8 text-gray-400" />
                <span className="text-sm text-gray-500">Loading video…</span>
              </div>
            )}
            <SafariFriendlyVideo
              variant="thumbnail"
              src={attachment.path}
              preload="metadata"
              muted
              className={cn(
                "h-full w-full object-contain",
                !thumbnailReady && "invisible",
              )}
              onLoadedData={() => setThumbnailReady(true)}
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <div className="scale-90 rounded-full bg-white/90 p-3 transition-transform duration-200 group-hover:scale-100">
                <Play className="h-8 w-8 fill-gray-800 text-gray-800" />
              </div>
            </div>
          </div>
        }
      >
        <SafariFriendlyVideo
          variant="modal"
          src={attachment.path}
          className="h-full w-full rounded-b-lg"
          controls
          playsInline
        />
      </ChatAttachmentPreviewDialog>
    );
  }

  if (attachment.type === "pdf" || isPdfFile(attachment.path)) {
    return (
      <ChatAttachmentPreviewDialog
        title={attachment.name}
        contentClassName={cn(
          "max-w-xs @sm:max-w-sm @md:max-w-md @lg:max-w-lg @xl:max-w-xl @2xl:max-w-2xl",
          ownerDialogTone,
        )}
        bodyClassName="p-4"
        trigger={
          <button
            className={cn(
              "relative w-fit cursor-pointer overflow-hidden rounded-lg bg-gray-200 p-4 transition-colors hover:bg-gray-300",
            )}
            data-umami-event="Chat_attachment_previewPDF_button"
            type="button"
          >
            <div className="flex items-center gap-3">
              <div className="rounded bg-white p-2">
                <FileText className="h-9 w-9 text-red-600" aria-hidden />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="truncate text-start text-sm font-medium text-gray-900">
                  {attachment.name}
                </p>
                <p className="text-start text-xs text-gray-500">
                  ({formatBytes(attachment.size)}) - Click to preview
                </p>
              </div>
            </div>
          </button>
        }
      >
        <div className="flex min-h-[500px] items-center justify-center rounded-lg bg-gray-100">
          <iframe
            src={attachment.path}
            className="h-full min-h-[500px] w-full rounded-lg"
            title={attachment.name}
          />
        </div>
      </ChatAttachmentPreviewDialog>
    );
  }

  return (
    <a
      href={attachment.path}
      target="_blank"
      rel="noreferrer noopener"
      className={cn(
        "relative w-fit max-w-[400px] cursor-pointer overflow-hidden rounded-lg bg-gray-200 p-4 transition-colors hover:bg-gray-300",
      )}
      data-umami-event="Chat_attachment_openInNewTab_link"
    >
      <div className="flex items-center gap-3">
        <div className="rounded bg-white p-2">
          <FileText className="h-9 w-9 text-slate-600" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-gray-900">
            {attachment.name}
          </p>
          <p className="text-start text-xs text-gray-500">
            ({formatBytes(attachment.size)}) -{" "}
            {getFileExtensionIcon(attachment.path).extension}
          </p>
        </div>
      </div>
    </a>
  );
}
