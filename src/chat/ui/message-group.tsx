import clsx from "clsx";
import { useChat } from "../model/chat";
import type { MessageGroup as MessageGroupItem } from "../model/thread";
import { formatClock } from "../model/time";
import type { Message, MessageStatus } from "../model/types";
import { ReadIcon, SentIcon } from "./icons";

const statusLabels: Record<MessageStatus, string> = {
  sending: "Sending",
  sent: "Sent",
  read: "Read",
  failed: "Not sent",
};

const StatusIcon = ({ status }: { status: MessageStatus }) => {
  if (status === "read") return <ReadIcon width={16} height={16} />;
  if (status === "sent") return <SentIcon width={16} height={16} />;
  return null;
};

const RetryButton = ({ message }: { message: Message }) => {
  const retry = useChat((state) => state.retry);

  return (
    <button
      type="button"
      onClick={() => retry(message)}
      className="-my-1 py-2 text-sm text-danger"
    >
      Not sent. <span className="font-semibold underline">Try again</span>
    </button>
  );
};

const Bubble = ({ message }: { message: Message }) => (
  <p
    className={clsx(
      "w-fit max-w-full rounded-2xl px-3.5 py-2 wrap-anywhere whitespace-pre-wrap",
      message.author === "me"
        ? "rounded-br-md bg-pine text-on-pine"
        : "rounded-bl-md border border-line bg-surface",
      message.status === "sending" && "opacity-70",
    )}
  >
    {message.text}
  </p>
);

const GroupMeta = ({ message }: { message: Message }) => (
  <p className="flex items-center gap-1 text-xs text-muted tabular-nums">
    <time dateTime={new Date(message.sentAt).toISOString()}>
      {formatClock(message.sentAt)}
    </time>
    {message.author === "me" && (
      <>
        <StatusIcon status={message.status} />
        <span className={clsx(message.status !== "sending" && "sr-only")}>
          {statusLabels[message.status]}
        </span>
      </>
    )}
  </p>
);

export const MessageGroup = ({
  author,
  messages,
}: Pick<MessageGroupItem, "author" | "messages">) => {
  const last = messages[messages.length - 1];

  return (
    <div
      className={clsx(
        "flex max-w-[85%] flex-col gap-1 lg:max-w-[70%]",
        author === "me" ? "items-end self-end" : "items-start self-start",
      )}
    >
      <span className="sr-only">{author === "me" ? "You" : "Customer"}</span>
      {messages.map((message) => (
        <div
          key={message.id}
          className={clsx(
            "flex max-w-full flex-col gap-1",
            author === "me" && "items-end",
          )}
        >
          <Bubble message={message} />
          {message.status === "failed" && <RetryButton message={message} />}
        </div>
      ))}
      {last.status !== "failed" && <GroupMeta message={last} />}
    </div>
  );
};
