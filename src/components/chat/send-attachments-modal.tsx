"use client";

/* eslint-disable @next/next/no-img-element -- ephemeral blob URLs for upload rows */

import {
  ChatMessageFormProvider,
  useChatMessageForm,
} from "@/components/chat/chat-message-form-provider";
import SendMessageForm from "@/components/chat/send-message-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SafariFriendlyVideo } from "@/components/media/safari-friendly-video";
import {
  useDeleteFileMutation,
  useUploadFilesMutation,
} from "@/services/files/api";
import type { FileSource } from "@/services/files/types";
import { cn, formatBytes, renderError } from "@/lib/utils";
import TooltipProvider from "@/providers/tooltip-provider";
import { CloudUpload, FileIcon, X } from "lucide-react";
import { SetStateAction, useCallback, useEffect, useState } from "react";
import { FormProvider, useForm, useFormContext } from "react-hook-form";

type Props = {
  scrollViewId: string;
};

type FormValues = { attachments?: string[] };

function SendAttachmentsModalInner({ scrollViewId }: Readonly<Props>) {
  const { acceptedFiles, resetAcceptedFiles } = useChatMessageForm();
  const [uploadFiles, { isLoading: isUploading }] = useUploadFilesMutation();
  const [deleteFile] = useDeleteFileMutation();
  const form = useFormContext<FormValues>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sources, setSources] = useState<FileSource[]>([]);

  const handleSourcesUpdate = useCallback(
    (value: SetStateAction<FileSource[]>) => {
      setSources((prevValue) => {
        const nextValue =
          typeof value === "function" ? value(prevValue) : value;
        form.setValue(
          "attachments",
          nextValue.map((source) => source.path),
          { shouldValidate: true },
        );
        return nextValue;
      });
    },
    [form],
  );

  const handleDeleteFile = useCallback(
    async (id: string) => {
      try {
        handleSourcesUpdate((prevSources) =>
          prevSources.filter((source) => source.id !== id),
        );
        await deleteFile(id).unwrap();
      } catch (error) {
        renderError(error);
      }
    },
    [deleteFile, handleSourcesUpdate],
  );

  const handleOpenChange = useCallback(
    (isOpen: boolean) => {
      if (!isOpen) {
        if (!form.formState.isSubmitSuccessful) {
          resetAcceptedFiles();
          handleSourcesUpdate([]);
        }
        setIsModalOpen(false);
      }
    },
    [
      form.formState.isSubmitSuccessful,
      handleSourcesUpdate,
      resetAcceptedFiles,
    ],
  );

  useEffect(() => {
    void (async () => {
      if (acceptedFiles.length) {
        setIsModalOpen(true);
        try {
          const uploaded = await uploadFiles({
            files: acceptedFiles.map(
              (accepted) =>
                new File([accepted], accepted.name, { type: accepted.type }),
            ),
          }).unwrap();
          setSources((prev) => {
            const next = [...prev, ...uploaded];
            form.setValue(
              "attachments",
              next.map((s) => s.path),
              { shouldValidate: true },
            );
            return next;
          });
          resetAcceptedFiles();
        } catch (error) {
          renderError(error);
        }
      }
    })();
  }, [acceptedFiles, form, resetAcceptedFiles, uploadFiles]);

  const pluralSuffix = sources.length > 1 ? "s" : "";

  return (
    <Dialog
      open={isModalOpen}
      onOpenChange={(open) => {
        if (open) setIsModalOpen(true);
        else handleOpenChange(false);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle
            className={cn("text-lg font-semibold text-neutral-900", {
              "text-gray-500 italic": isUploading,
            })}
          >
            {isUploading
              ? "Hold tight, we're uploading your files…"
              : `${sources.length} file${pluralSuffix}`}
          </DialogTitle>
        </DialogHeader>
        <div className="max-h-[75vh] space-y-5 overflow-auto rounded-xl border p-5">
          {acceptedFiles.map((file) => (
            <div
              key={`${file.name}-${file.size}`}
              className="pointer-events-none relative flex flex-col gap-y-2 rounded-xl bg-[#F6F8FA]/70 p-2"
            >
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-gray-500/50 font-semibold text-white">
                <CloudUpload className="size-8 animate-bounce" />
                Uploading…
              </div>
              <div className="flex items-center justify-between gap-x-4">
                <div className="flex min-w-0 flex-1 items-center gap-x-3">
                  {file.type.startsWith("video") && (
                    <div className="flex size-12 flex-none items-center justify-center overflow-hidden rounded-lg">
                      <SafariFriendlyVideo
                        variant="thumbnail"
                        src={URL.createObjectURL(file)}
                        mimeType={file.type || "video/mp4"}
                        className="size-full object-cover"
                      />
                    </div>
                  )}
                  {file.type.startsWith("image") && (
                    <div className="flex size-12 flex-none items-center justify-center overflow-hidden rounded-lg">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={file.name}
                        height={50}
                        width={50}
                        className="size-full object-cover"
                      />
                    </div>
                  )}
                  {!file.type.startsWith("video") &&
                    !file.type.startsWith("image") && (
                      <div className="flex size-11 flex-none items-center justify-center rounded-lg border border-slate-300 p-1">
                        <FileIcon className="size-5 text-slate-400" />
                      </div>
                    )}
                  <div className="flex min-w-0 flex-1 flex-col items-start">
                    <p
                      className="w-full truncate text-sm font-medium text-gray-900"
                      title={file.name}
                    >
                      {file.name}
                    </p>
                    <span className="text-xs">{formatBytes(file.size)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {sources.map((file) => (
            <div
              key={file.path}
              className="flex flex-col gap-y-2 rounded-xl bg-[#F6F8FA] p-2"
            >
              <div className="flex items-center justify-between gap-x-4">
                <div className="flex min-w-0 flex-1 items-center gap-x-3">
                  {file.type.startsWith("video") && (
                    <div className="flex size-12 flex-none items-center justify-center overflow-hidden rounded-lg">
                      <SafariFriendlyVideo
                        variant="thumbnail"
                        src={file.path}
                        mimeType={file.type || undefined}
                        preload="none"
                        className="size-full object-cover"
                      />
                    </div>
                  )}
                  {file.type.startsWith("image") && (
                    <div className="flex size-12 flex-none items-center justify-center overflow-hidden rounded-lg">
                      <img
                        src={file.path}
                        alt={file.name}
                        height={50}
                        width={50}
                        className="size-full object-cover"
                      />
                    </div>
                  )}
                  {!file.type.startsWith("video") &&
                    !file.type.startsWith("image") && (
                      <div className="flex size-11 flex-none items-center justify-center rounded-lg border border-slate-300 p-1">
                        <FileIcon className="size-5 text-slate-400" />
                      </div>
                    )}
                  <div className="flex min-w-0 flex-1 flex-col items-start">
                    <p
                      className="w-full truncate text-sm font-medium text-gray-700"
                      title={file.name}
                    >
                      {file.name}
                    </p>
                    <span className="text-xs">{formatBytes(file.size)}</span>
                  </div>
                </div>
                <TooltipProvider label="Remove file">
                  <Button
                    type="button"
                    variant="iconOnly"
                    className="ease flex size-6 cursor-pointer flex-col items-center justify-center rounded-md border transition-colors hover:bg-slate-100"
                    onClick={() => handleDeleteFile(file.id)}
                    umamiEvent="Chat_sendAttachments_removeFile_button"
                  >
                    <X className="size-4 text-slate-500" />
                  </Button>
                </TooltipProvider>
              </div>
            </div>
          ))}
        </div>
        <SendMessageForm
          blockSend={acceptedFiles.length > 0}
          hideAttachmentsButton
          scrollViewId={scrollViewId}
        />
      </DialogContent>
    </Dialog>
  );
}

export default function SendAttachmentsModal({ scrollViewId }: Readonly<Props>) {
  const form = useForm<FormValues>({
    defaultValues: { attachments: [] },
  });
  return (
    <ChatMessageFormProvider>
      <FormProvider {...form}>
        <SendAttachmentsModalInner scrollViewId={scrollViewId} />
      </FormProvider>
    </ChatMessageFormProvider>
  );
}
