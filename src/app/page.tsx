"use client";

import ChatMessageLinkPreview from "@/components/chat/chat-message-link-preview";
import MessageAttachmentBanner from "@/components/chat/message-attachment-banner";
import { FilePreviewModal } from "@/components/ui/file-preview-modal";
import { useState } from "react";

const SAMPLE_MP4 =
  "https://s3.us-west-004.backblazeb2.com/refcatprodbuck/593e8f84-7f2b-4fca-91de-a2342cf482e5-Cade_s_20Video_20-_20Jan_2026_2C_202026.mp4";

const SAMPLE_MOV =
  "https://s3.us-west-004.backblazeb2.com/backblazetestbucket/81a5748f-eda6-460d-be5d-4f51c57ebb27-6747c23c-6092-4bad-b71c-173e25d3ad6d-IMG_1874.MOV";

export default function Home() {
  const [previewPath, setPreviewPath] = useState<string | null>(null);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 p-8">
      <div>
        <h1 className="mb-2 text-2xl font-semibold text-neutral-900">
          Safari-friendly video previews
        </h1>
        <p className="text-sm text-neutral-600">
          Open the dialogs and use native controls. Thumbnails use correct URLs
          and explicit <code className="rounded bg-neutral-100 px-1">type</code>
          ; modals omit <code className="rounded bg-neutral-100 px-1">autoPlay</code>{" "}
          and placeholder caption tracks.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Chat attachment (MP4)</h2>
        <MessageAttachmentBanner
          attachment={{
            id: "1",
            name: "Cade video.mp4",
            path: SAMPLE_MP4,
            type: "video",
            size: 768_265,
          }}
          sender={{ id: "other", firstname: "Pat", lastname: "Lee" }}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Chat attachment (MOV)</h2>
        <MessageAttachmentBanner
          attachment={{
            id: "2",
            name: "IMG_1874.MOV",
            path: SAMPLE_MOV,
            type: "video",
            size: 27_862_801,
          }}
          sender={{ id: "other", firstname: "Pat", lastname: "Lee" }}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Link preview (direct URL)</h2>
        <ChatMessageLinkPreview
          message={`Check ${SAMPLE_MP4}`}
          payload={{
            metadata: {
              link: SAMPLE_MP4,
              title: "Linked MP4",
              description: "Opens in dialog with SafariFriendlyVideo",
            },
          }}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">File preview modal</h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white"
            onClick={() => setPreviewPath(SAMPLE_MP4)}
          >
            Preview MP4
          </button>
          <button
            type="button"
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white"
            onClick={() => setPreviewPath(SAMPLE_MOV)}
          >
            Preview MOV
          </button>
        </div>
        {previewPath && (
          <FilePreviewModal
            open
            onClose={() => setPreviewPath(null)}
            filePath={previewPath}
            fileName={previewPath.endsWith(".MOV") ? "clip.MOV" : "clip.mp4"}
          />
        )}
      </section>
    </main>
  );
}
