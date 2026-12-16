import clsx from "clsx";
import Link from "next/link";
import type { Conversation } from "../model/types";
import { Avatar } from "./avatar";
import { BackIcon } from "./icons";

type ThreadHeaderProps = {
  conversation: Conversation;
  jobOpen: boolean;
  jobPanelId: string;
  onToggleJob: () => void;
};

export const ThreadHeader = ({
  conversation,
  jobOpen,
  jobPanelId,
  onToggleJob,
}: ThreadHeaderProps) => (
  <header className="flex items-center gap-3 border-b border-line bg-surface py-2.5 pr-3 pl-1 md:px-5">
    <Link
      href="/"
      aria-label="Back to conversations"
      className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full md:hidden"
    >
      <BackIcon />
    </Link>
    <Avatar name={conversation.name} online={conversation.online} />
    <div className="min-w-0 flex-1">
      <h2 className="truncate text-lg leading-6 font-semibold">
        {conversation.name}
      </h2>
      <p className="truncate text-sm text-muted">{conversation.job.bike}</p>
    </div>
    <button
      type="button"
      aria-expanded={jobOpen}
      aria-controls={jobPanelId}
      onClick={onToggleJob}
      className={clsx(
        "h-11 shrink-0 rounded-lg px-3 font-medium text-link xl:hidden",
        jobOpen ? "bg-pine-soft" : "hover:bg-thread",
      )}
    >
      Repair
    </button>
  </header>
);
