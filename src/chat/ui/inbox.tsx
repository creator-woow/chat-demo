import clsx from "clsx";
import { useState } from "react";
import { useChat } from "../model/chat";
import { buildInbox, type InboxFilter } from "../model/inbox";
import { ConnectionSwitch } from "./connection-switch";
import { ConversationRow } from "./conversation-row";
import { SearchIcon } from "./icons";

const filters: { value: InboxFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
];

type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
};

const SearchField = ({ value, onChange }: SearchFieldProps) => (
  <label className="relative block">
    <span className="sr-only">Search conversations</span>
    <SearchIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Search name, bike or message"
      className="h-11 w-full rounded-lg border border-line bg-thread pr-3 pl-10 text-base placeholder:text-muted"
    />
  </label>
);

type FilterButtonsProps = {
  value: InboxFilter;
  onChange: (value: InboxFilter) => void;
};

const FilterButtons = ({ value, onChange }: FilterButtonsProps) => (
  <div role="group" aria-label="Filter conversations" className="flex gap-2">
    {filters.map((filter) => (
      <button
        key={filter.value}
        type="button"
        aria-pressed={filter.value === value}
        onClick={() => onChange(filter.value)}
        className={clsx(
          "h-10 rounded-lg px-3.5 text-[0.9375rem] font-medium transition-colors",
          filter.value === value
            ? "bg-pine text-on-pine"
            : "text-muted hover:bg-thread",
        )}
      >
        {filter.label}
      </button>
    ))}
  </div>
);

const EmptyInbox = ({ search }: { search: string }) => (
  <p className="px-4 py-10 text-center text-muted">
    {search ? `Nothing found for “${search}”.` : "No unread messages."}
  </p>
);

export const Inbox = ({ activeId }: { activeId: string | null }) => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<InboxFilter>("all");
  const conversations = useChat((state) => state.conversations);
  const messages = useChat((state) => state.messages);
  const rows = buildInbox({
    conversations,
    messages,
    search,
    filter,
    activeId,
  });

  return (
    <nav
      aria-label="Conversations"
      className={clsx(
        "w-full flex-col border-line bg-surface md:flex md:w-80 md:shrink-0 md:border-r lg:w-96",
        activeId ? "hidden" : "flex",
      )}
    >
      <header className="grid gap-3 p-4">
        <h1 className="text-2xl font-bold tracking-tight">Workshop inbox</h1>
        <SearchField value={search} onChange={setSearch} />
        <FilterButtons value={filter} onChange={setFilter} />
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {rows.length ? (
          <ul>
            {rows.map((row) => (
              <ConversationRow
                key={row.conversation.id}
                active={row.conversation.id === activeId}
                {...row}
              />
            ))}
          </ul>
        ) : (
          <EmptyInbox search={search.trim()} />
        )}
      </div>
      <ConnectionSwitch />
    </nav>
  );
};
