"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Props = {
  title: string;
  contentClassName?: string;
  bodyClassName?: string;
  trigger: ReactNode;
  children: ReactNode;
};

export function ChatAttachmentPreviewDialog({
  title,
  contentClassName,
  bodyClassName,
  trigger,
  children,
}: Readonly<Props>) {
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className={cn("max-h-[95vh] overflow-hidden", contentClassName)}>
        <DialogHeader>
          <DialogTitle className="truncate pr-8">{title}</DialogTitle>
        </DialogHeader>
        <div className={cn("min-h-0 flex-1 overflow-auto", bodyClassName)}>
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}
