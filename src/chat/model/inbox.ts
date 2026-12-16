import type { Conversation, Message } from "./types";

export type InboxFilter = "all" | "unread";

export type InboxRow = {
  conversation: Conversation;
  lastMessage: Message | undefined;
};

type InboxQuery = {
  conversations: Record<string, Conversation>;
  messages: Record<string, Message[]>;
  search: string;
  filter: InboxFilter;
  activeId: string | null;
};

const includes = (value: string, needle: string) =>
  value.toLowerCase().includes(needle);

const matchesSearch = (
  { name, job }: Conversation,
  messages: Message[],
  needle: string,
) =>
  !needle ||
  includes(name, needle) ||
  includes(job.bike, needle) ||
  includes(job.number, needle) ||
  messages.some(({ text }) => includes(text, needle));

export const buildInbox = ({
  conversations,
  messages,
  search,
  filter,
  activeId,
}: InboxQuery): InboxRow[] => {
  const needle = search.trim().toLowerCase();

  return Object.values(conversations)
    .filter(
      ({ id, unread }) => filter === "all" || unread > 0 || id === activeId,
    )
    .filter((conversation) =>
      matchesSearch(conversation, messages[conversation.id] ?? [], needle),
    )
    .map((conversation) => ({
      conversation,
      lastMessage: messages[conversation.id]?.at(-1),
    }))
    .sort(
      (a, b) => (b.lastMessage?.sentAt ?? 0) - (a.lastMessage?.sentAt ?? 0),
    );
};
