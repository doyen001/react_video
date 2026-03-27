"use client";

import type { FileSource } from "@/services/files/types";
import { useCallback, useState } from "react";

export function useUploadFilesMutation(): [
  (arg: { files: File[] }) => { unwrap: () => Promise<FileSource[]> },
  { isLoading: boolean },
] {
  const [isLoading, setIsLoading] = useState(false);
  const upload = useCallback((arg: { files: File[] }) => {
    return {
      unwrap: async () => {
        setIsLoading(true);
        try {
          return arg.files.map((f, i) => ({
            id: `local-${i}-${f.name}`,
            path: URL.createObjectURL(f),
            name: f.name,
            type: f.type || "application/octet-stream",
            size: f.size,
          }));
        } finally {
          setIsLoading(false);
        }
      },
    };
  }, []);
  return [upload, { isLoading }];
}

export function useDeleteFileMutation(): [
  (id: string) => { unwrap: () => Promise<void> },
] {
  const del = useCallback((id: string) => {
    void id;
    return { unwrap: async () => {} };
  }, []);
  return [del];
}
