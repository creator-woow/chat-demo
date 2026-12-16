import type { Conversation, Message } from "./types";

export const makeMessage = (patch: Partial<Message> = {}): Message => ({
  id: "m1",
  conversationId: "a",
  author: "them",
  text: "Hello",
  sentAt: new Date(2026, 4, 12, 12, 0).getTime(),
  status: "read",
  ...patch,
});

export const makeConversation = (
  patch: Partial<Conversation> = {},
): Conversation => ({
  id: "a",
  name: "Alex Reed",
  online: false,
  typing: false,
  unread: 0,
  draft: "",
  job: {
    number: "R-1",
    bike: "Road bike",
    work: [],
    stage: "Waiting",
    due: "Friday",
    price: "€10",
  },
  ...patch,
});
