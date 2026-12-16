import { useId, useState, type Ref } from "react";
import { useChat } from "../model/chat";
import { buildThread, type ThreadItem } from "../model/thread";
import { formatDay } from "../model/time";
import type { Conversation, Message } from "../model/types";
import { Composer } from "./composer";
import { DownIcon } from "./icons";
import { JobDetails } from "./job-details";
import { MessageGroup } from "./message-group";
import { ThreadHeader } from "./thread-header";
import { useThreadScroll } from "./use-thread-scroll";

const noMessages: Message[] = [];

const DayDivider = ({ at }: { at: number }) => (
  <p className="self-center py-1 text-sm text-muted">{formatDay(at)}</p>
);

const UnreadDivider = ({ ref }: { ref: Ref<HTMLDivElement> }) => (
  <div
    ref={ref}
    className="flex items-center gap-3 py-1 text-sm font-medium before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line"
  >
    New messages
  </div>
);

type ThreadRowProps = { item: ThreadItem; unreadRef: Ref<HTMLDivElement> };

const ThreadRow = ({ item, unreadRef }: ThreadRowProps) => {
  if (item.kind === "day") return <DayDivider at={item.at} />;
  if (item.kind === "unread") return <UnreadDivider ref={unreadRef} />;
  return <MessageGroup author={item.author} messages={item.messages} />;
};

const TypingIndicator = ({ name }: { name: string }) => (
  <div className="flex items-center gap-1 self-start rounded-2xl rounded-bl-md border border-line bg-surface px-4 py-3.5">
    <span className="sr-only">{name} is typing</span>
    <span className="size-1.5 animate-typing rounded-full bg-muted" />
    <span className="size-1.5 animate-typing rounded-full bg-muted [animation-delay:150ms]" />
    <span className="size-1.5 animate-typing rounded-full bg-muted [animation-delay:300ms]" />
  </div>
);

const OfflineNotice = () => (
  <p
    role="status"
    className="border-b border-line bg-surface px-4 py-2.5 text-center text-sm text-danger"
  >
    No connection. Messages will be sent when it’s back.
  </p>
);

type ScrollButtonProps = { missed: number; onClick: () => void };

const ScrollButton = ({ missed, onClick }: ScrollButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={missed ? `${missed} new, go to latest` : "Go to latest message"}
    className="absolute right-4 bottom-4 flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-line bg-surface px-3 font-medium shadow-md"
  >
    {missed > 0 && <span className="tabular-nums">{missed} new</span>}
    <DownIcon />
  </button>
);

export const Thread = ({ conversation }: { conversation: Conversation }) => {
  const { id, name, typing, job } = conversation;
  const messages = useChat((state) => state.messages[id] ?? noMessages);
  const firstUnreadId = useChat((state) => state.firstUnreadId);
  const connected = useChat((state) => state.connected);
  const [jobOpen, setJobOpen] = useState(false);
  const jobPanelId = useId();
  const {
    scrollerRef,
    contentRef,
    unreadRef,
    handleScroll,
    scrollToBottom,
    away,
    missed,
  } = useThreadScroll(messages);

  return (
    <>
      <main className="flex min-w-0 flex-1 flex-col bg-thread">
        <ThreadHeader
          conversation={conversation}
          jobOpen={jobOpen}
          jobPanelId={jobPanelId}
          onToggleJob={() => setJobOpen((open) => !open)}
        />
        <div
          id={jobPanelId}
          hidden={!jobOpen}
          className="max-h-[45dvh] shrink-0 overflow-y-auto border-b border-line bg-surface xl:hidden"
        >
          <JobDetails job={job} />
        </div>
        {!connected && <OfflineNotice />}
        <div className="relative min-h-0 flex-1">
          <div
            ref={scrollerRef}
            onScroll={handleScroll}
            tabIndex={0}
            role="log"
            aria-label={`Messages with ${name}`}
            className="relative h-full overflow-y-auto overscroll-contain -outline-offset-2"
          >
            <div
              ref={contentRef}
              className="mx-auto flex min-h-full max-w-4xl flex-col justify-end gap-3 px-3 py-4 md:px-5"
            >
              {buildThread(messages, firstUnreadId).map((item) => (
                <ThreadRow key={item.id} item={item} unreadRef={unreadRef} />
              ))}
              {typing && <TypingIndicator name={name} />}
            </div>
          </div>
          {away && <ScrollButton missed={missed} onClick={scrollToBottom} />}
        </div>
        <Composer conversation={conversation} onSend={scrollToBottom} />
      </main>
      <aside
        aria-label="Repair details"
        className="hidden w-72 shrink-0 overflow-y-auto border-l border-line bg-surface xl:block"
      >
        <h2 className="px-5 pt-5 text-lg font-semibold">Repair details</h2>
        <JobDetails job={job} />
      </aside>
    </>
  );
};
