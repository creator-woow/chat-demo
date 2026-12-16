import { createStore } from "zustand/vanilla";
import type {
  ChatTransport,
  Conversation,
  Message,
  MessageStatus,
  TransportEvent,
} from "./types";

export type ChatSeed = {
  conversations: Record<string, Conversation>;
  messages: Record<string, Message[]>;
};

export type ChatState = ChatSeed & {
  activeId: string | null;
  firstUnreadId: string | null;
  connected: boolean;
  open: (id: string | null) => void;
  setDraft: (id: string, draft: string) => void;
  send: (id: string) => Promise<void>;
  retry: (message: Message) => Promise<void>;
  setConnected: (connected: boolean) => Promise<void>;
  listen: () => () => void;
};

type ChatDeps = {
  transport: ChatTransport;
  seed: ChatSeed;
  now?: () => number;
  createId?: () => string;
};

const bySentAt = (a: Message, b: Message) => a.sentAt - b.sentAt;

const upsert = (messages: Message[], message: Message) =>
  [...messages.filter(({ id }) => id !== message.id), message].sort(bySentAt);

const findFirstUnreadId = (messages: Message[], unread: number) =>
  unread > 0
    ? (messages.filter(({ author }) => author === "them").at(-unread)?.id ??
      null)
    : null;

export const createChatStore = ({
  transport,
  seed,
  now = Date.now,
  createId = () => crypto.randomUUID(),
}: ChatDeps) =>
  createStore<ChatState>()((set, get) => {
    const patchConversation = (id: string, patch: Partial<Conversation>) =>
      set(({ conversations }) => ({
        conversations: {
          ...conversations,
          [id]: { ...conversations[id], ...patch },
        },
      }));

    const putMessage = (message: Message) =>
      set(({ messages }) => ({
        messages: {
          ...messages,
          [message.conversationId]: upsert(
            messages[message.conversationId] ?? [],
            message,
          ),
        },
      }));

    const setStatus = (
      { id, conversationId }: Message,
      status: MessageStatus,
    ) =>
      set(({ messages }) => ({
        messages: {
          ...messages,
          [conversationId]: messages[conversationId].map((message) =>
            message.id === id ? { ...message, status } : message,
          ),
        },
      }));

    const deliver = async (message: Message) => {
      putMessage(message);
      try {
        await transport.send(message);
        setStatus(message, "sent");
      } catch {
        setStatus(message, "failed");
      }
    };

    const receive = (event: TransportEvent) => {
      if (event.type === "typing") {
        patchConversation(event.conversationId, { typing: event.typing });
        return;
      }

      if (event.type === "read") {
        set(({ messages }) => ({
          messages: {
            ...messages,
            [event.conversationId]: messages[event.conversationId].map(
              (message) =>
                message.author === "me" && message.status === "sent"
                  ? { ...message, status: "read" }
                  : message,
            ),
          },
        }));
        return;
      }

      const { message } = event;
      const { activeId, conversations, messages } = get();
      const known = messages[message.conversationId]?.some(
        ({ id }) => id === message.id,
      );
      if (known) return;

      putMessage(message);
      patchConversation(message.conversationId, {
        typing: false,
        unread:
          message.conversationId === activeId
            ? 0
            : conversations[message.conversationId].unread + 1,
      });
    };

    return {
      ...seed,
      activeId: null,
      firstUnreadId: null,
      connected: true,

      open: (id) => {
        const { activeId, conversations, messages } = get();
        if (id === activeId) return;
        if (!id || !conversations[id]) {
          set({ activeId: null, firstUnreadId: null });
          return;
        }
        set({
          activeId: id,
          firstUnreadId: findFirstUnreadId(
            messages[id] ?? [],
            conversations[id].unread,
          ),
        });
        patchConversation(id, { unread: 0 });
      },

      setDraft: (id, draft) => patchConversation(id, { draft }),

      send: async (id) => {
        const text = get().conversations[id].draft.trim();
        if (!text) return;
        patchConversation(id, { draft: "" });
        set({ firstUnreadId: null });
        await deliver({
          id: createId(),
          conversationId: id,
          author: "me",
          text,
          sentAt: now(),
          status: "sending",
        });
      },

      retry: (message) =>
        deliver({ ...message, sentAt: now(), status: "sending" }),

      setConnected: async (connected) => {
        transport.setConnected(connected);
        set({ connected });
        if (!connected) return;
        const failed = Object.values(get().messages)
          .flat()
          .filter(({ status }) => status === "failed")
          .sort(bySentAt);
        await Promise.all(failed.map((message) => get().retry(message)));
      },

      listen: () => transport.subscribe(receive),
    };
  });
