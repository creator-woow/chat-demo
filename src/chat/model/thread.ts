import { isSameDay } from "./time";
import type { Author, Message } from "./types";

const GROUP_WINDOW = 5 * 60 * 1000;

export type MessageGroup = {
  kind: "group";
  id: string;
  author: Author;
  messages: Message[];
};

export type ThreadItem =
  | { kind: "day"; id: string; at: number }
  | { kind: "unread"; id: string }
  | MessageGroup;

const continuesGroup = (item: ThreadItem | undefined, message: Message) =>
  item?.kind === "group" &&
  item.author === message.author &&
  message.sentAt - item.messages[item.messages.length - 1].sentAt <=
    GROUP_WINDOW;

const dayItem = (message: Message): ThreadItem => ({
  kind: "day",
  id: `day-${message.id}`,
  at: message.sentAt,
});

const groupItem = (message: Message): ThreadItem => ({
  kind: "group",
  id: `group-${message.id}`,
  author: message.author,
  messages: [message],
});

export const buildThread = (
  messages: Message[],
  firstUnreadId: string | null,
): ThreadItem[] =>
  messages.reduce<ThreadItem[]>((items, message, index) => {
    const previous = messages[index - 1];
    const startsDay = !previous || !isSameDay(previous.sentAt, message.sentAt);
    const startsUnread = message.id === firstUnreadId;
    const last = items[items.length - 1];

    if (!startsDay && !startsUnread && continuesGroup(last, message)) {
      const group = last as MessageGroup;
      return [
        ...items.slice(0, -1),
        { ...group, messages: [...group.messages, message] },
      ];
    }

    return [
      ...items,
      ...(startsDay ? [dayItem(message)] : []),
      ...(startsUnread
        ? [{ kind: "unread", id: `unread-${message.id}` } as const]
        : []),
      groupItem(message),
    ];
  }, []);
