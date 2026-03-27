"use client";

import { Button } from "@/components/ui/button";
import { SafariFriendlyVideo } from "@/components/media/safari-friendly-video";
import {
  useDeleteFileMutation,
  useUploadFilesMutation,
} from "@/services/files/api";
import type { FileSource } from "@/services/files/types";
import { cn, formatBytes, renderError } from "@/lib/utils";
import TooltipProvider from "@/providers/tooltip-provider";
import { CloudUpload, FileIcon, Paperclip, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import Dropzone, {
  type DropzoneProps,
  type FileRejection,
} from "react-dropzone";
import { toast } from "sonner";

type Props = {
  accept?: DropzoneProps["accept"];
  disabled?: boolean;
  maxFiles?: DropzoneProps["maxFiles"];
  maxSize?: DropzoneProps["maxSize"];
  onSourcesChange?: (sources: string[]) => void;
};

export default function FileUploader({
  accept,
  disabled,
  maxFiles = Infinity,
  maxSize,
  onSourcesChange,
}: Props) {
  const [acceptedFiles, setAcceptedFiles] = useState<File[]>([]);
  const [sources, setSources] = useState<FileSource[]>([]);
  const [uploadFiles] = useUploadFilesMutation();
  const [deleteFile] = useDeleteFileMutation();

  const handleFilesDrop = useCallback(
    async (incoming: File[], rejectedFiles: FileRejection[]) => {
      if (rejectedFiles.length > maxFiles) {
        toast.error(`You can only upload up to ${maxFiles} files`);
        return;
      }
      if (rejectedFiles.length > 0) {
        rejectedFiles.forEach((file) => {
          toast.error(`File: ${file.file.name} was rejected`);
        });
        return;
      }
      setAcceptedFiles((prevFiles) => [...prevFiles, ...incoming]);
    },
    [maxFiles],
  );

  const handleDeleteFile = useCallback(
    async (id: string) => {
      try {
        setSources((prevSources) =>
          prevSources.filter((source) => source.id !== id),
        );
        await deleteFile(id).unwrap();
      } catch (error) {
        renderError(error);
      }
    },
    [deleteFile],
  );

  useEffect(() => {
    void (async () => {
      if (acceptedFiles.length > 0) {
        try {
          const data = await uploadFiles({ files: acceptedFiles }).unwrap();
          setSources((prev) => {
            const next = data.concat(prev);
            onSourcesChange?.(next.map((source) => source.path));
            return next;
          });
        } catch (error) {
          renderError(error);
        } finally {
          setAcceptedFiles([]);
        }
      }
    })();
  }, [acceptedFiles, onSourcesChange, uploadFiles]);

  return (
    <div className="space-y-5">
      <Dropzone
        noClick
        disabled={disabled || sources.length >= maxFiles}
        maxFiles={maxFiles}
        maxSize={maxSize}
        onDrop={handleFilesDrop}
        accept={accept}
      >
        {({ getRootProps, getInputProps, isDragActive, open }) => (
          <div
            {...getRootProps({
              "aria-label": "dropzone area",
            })}
            onClick={open}
            className={cn(
              "ease flex h-36 w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed bg-[#F5F8FF] p-4 transition-colors",
              isDragActive
                ? "border-slate-400 bg-slate-50"
                : "border-slate-300",
              (disabled || sources.length >= maxFiles) &&
                "pointer-events-none opacity-50",
            )}
          >
            <div className="flex flex-col items-center gap-5">
              <CloudUpload className="size-7 text-[#30518F]" />
              <p className="text-center text-sm">
                Drag and drop file or{" "}
                <span className="text-[#4472CA]">Upload</span>
              </p>
              <input type="file" {...getInputProps()} />
            </div>
          </div>
        )}
      </Dropzone>
      {(acceptedFiles.length > 0 || (sources && sources.length > 0)) && (
        <div className="space-y-4">
          <div className="flex items-center gap-x-2">
            <h3 className="font-semibold text-gray-700">Attached files</h3>
            <Paperclip className="size-4 text-gray-400" />
          </div>
          <div className="space-y-5 rounded-xl border p-5">
            {acceptedFiles?.map((file) => (
              <div
                key={`${file.name}-${file.size}`}
                className="pointer-events-none relative flex flex-col gap-y-2 rounded-xl bg-[#F6F8FA]/70 p-2"
              >
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-gray-500/50 font-semibold text-white">
                  <CloudUpload className="size-8 animate-bounce" />
                  Uploading…
                </div>
                <div className="flex items-center justify-between gap-x-4">
                  <div className="flex flex-1 items-center gap-x-3">
                    {file.type.startsWith("video") && (
                      <div className="flex size-12 items-center justify-center overflow-hidden rounded-lg">
                        <SafariFriendlyVideo
                          variant="thumbnail"
                          src={URL.createObjectURL(file)}
                          mimeType={file.type || "video/mp4"}
                          className="size-full object-cover"
                        />
                      </div>
                    )}
                    {file.type.startsWith("image") && (
                      <div className="flex size-12 items-center justify-center overflow-hidden rounded-lg">
                        <Image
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
                    <div className="flex flex-col items-start">
                      <p className="line-clamp-1 text-sm font-medium text-gray-900">
                        {file.name}
                      </p>
                      <span className="text-xs">{formatBytes(file.size)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {sources?.map((file) => (
              <div
                key={file.path}
                className="flex flex-col gap-y-2 rounded-xl bg-[#F6F8FA] p-2"
              >
                <div className="flex items-center justify-between gap-x-4">
                  <div className="flex flex-1 items-center gap-x-3">
                    {file.type.startsWith("video") && (
                      <div className="flex size-12 items-center justify-center overflow-hidden rounded-lg">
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
                      <div className="flex size-12 items-center justify-center overflow-hidden rounded-lg">
                        <Image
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
                    <div className="flex flex-col items-start">
                      <p className="line-clamp-1 text-sm font-medium text-gray-700">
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
                      umamiEvent="UI_fileUploader_removeFile_button"
                    >
                      <X className="size-4 text-slate-500" />
                    </Button>
                  </TooltipProvider>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
