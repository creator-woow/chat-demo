import clsx from "clsx";
import Link from "next/link";
import type { InboxRow } from "../model/inbox";
import { formatListTime } from "../model/time";
import { Avatar } from "./avatar";

type ConversationRowProps = InboxRow & { active: boolean };

const Preview = ({ conversation, lastMessage }: InboxRow) => {
  if (conversation.typing) {
    return <span className="text-link">Typing…</span>;
  }
  if (conversation.draft) {
    return (
      <>
        <span className="text-danger">Draft: </span>
        {conversation.draft}
      </>
    );
  }
  if (lastMessage?.status === "failed") {
    return <span className="text-danger">Not sent: {lastMessage.text}</span>;
  }
  return (
    <>
      {lastMessage?.author === "me" && "You: "}
      {lastMessage?.text}
    </>
  );
};

const UnreadBadge = ({ count }: { count: number }) => (
  <span className="grid h-5.5 min-w-5.5 place-items-center rounded-full bg-signal px-1.5 text-xs font-bold text-on-signal tabular-nums">
    {count}
    <span className="sr-only"> unread</span>
  </span>
);

export const ConversationRow = ({
  conversation,
  lastMessage,
  active,
}: ConversationRowProps) => (
  <li>
    <Link
      href={`/?c=${conversation.id}`}
      aria-current={active ? "page" : undefined}
      className={clsx(
        "flex items-center gap-3 px-4 py-3 -outline-offset-2 transition-colors",
        active ? "bg-pine-soft" : "hover:bg-thread",
      )}
    >
      <Avatar name={conversation.name} online={conversation.online} />
      <span className="grid min-w-0 flex-1 grid-cols-1 gap-0.5">
        <span className="flex items-baseline gap-2">
          <span className="truncate font-semibold">{conversation.name}</span>
          {lastMessage && (
            <time className="ml-auto shrink-0 text-sm text-muted tabular-nums">
              {formatListTime(lastMessage.sentAt)}
            </time>
          )}
        </span>
        <span className="flex items-center gap-2">
          <span
            className={clsx(
              "min-w-0 flex-1 truncate text-[0.9375rem]",
              conversation.unread ? "font-medium text-ink" : "text-muted",
            )}
          >
            <Preview conversation={conversation} lastMessage={lastMessage} />
          </span>
          {conversation.unread > 0 && (
            <UnreadBadge count={conversation.unread} />
          )}
        </span>
      </span>
    </Link>
  </li>
);
