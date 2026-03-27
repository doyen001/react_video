"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type ChatMessageFormContextValue = {
  acceptedFiles: File[];
  setAcceptedFiles: (files: File[]) => void;
  resetAcceptedFiles: () => void;
};

const ChatMessageFormContext = createContext<ChatMessageFormContextValue | null>(
  null,
);

export function ChatMessageFormProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [acceptedFiles, setAcceptedFilesState] = useState<File[]>([]);
  const setAcceptedFiles = useCallback((files: File[]) => {
    setAcceptedFilesState(files);
  }, []);
  const resetAcceptedFiles = useCallback(() => {
    setAcceptedFilesState([]);
  }, []);
  const value = useMemo(
    () => ({
      acceptedFiles,
      setAcceptedFiles,
      resetAcceptedFiles,
    }),
    [acceptedFiles, setAcceptedFiles, resetAcceptedFiles],
  );
  return (
    <ChatMessageFormContext.Provider value={value}>
      {children}
    </ChatMessageFormContext.Provider>
  );
}

export function useChatMessageForm(): ChatMessageFormContextValue {
  const ctx = useContext(ChatMessageFormContext);
  if (!ctx) {
    throw new Error("useChatMessageForm must be used within ChatMessageFormProvider");
  }
  return ctx;
}
