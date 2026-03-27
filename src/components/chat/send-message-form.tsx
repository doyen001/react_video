"use client";

type Props = {
  blockSend?: boolean;
  hideAttachmentsButton?: boolean;
  scrollViewId: string;
};

/** Placeholder send area; wire to your real chat composer in the host app. */
export default function SendMessageForm(props: Readonly<Props>) {
  void props;
  return (
    <p className="text-sm text-gray-500">
      Attach files above, then integrate your send action here.
    </p>
  );
}
