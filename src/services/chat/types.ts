export type ChatMessage = {
  payload?: {
    metadata?: Partial<{
      link: string;
      title: string;
      description: string;
      image: string;
      icon: string;
      siteName: string;
      isVideo: boolean;
      videoUrl: string;
    }>;
  };
};
