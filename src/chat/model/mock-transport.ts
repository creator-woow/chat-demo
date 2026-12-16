import type { ChatTransport, Message, TransportEvent } from "./types";

type MockScript = {
  replies: Record<string, string[]>;
  ambient: { conversationId: string; text: string; delay: number }[];
};

const LATENCY = 500;
const READ_DELAY = 700;
const TYPING_DELAY = 1300;
const REPLY_DELAY = 3400;

export const createMockTransport = ({
  replies,
  ambient,
}: MockScript): ChatTransport => {
  const listeners = new Set<(event: TransportEvent) => void>();
  const pendingReplies = new Map<string, ReturnType<typeof setTimeout>[]>();
  const usedReplies = new Map<string, number>();
  let backlog: TransportEvent[] = [];
  let connected = true;

  const broadcast = (event: TransportEvent) =>
    listeners.forEach((listener) => listener(event));

  const emit = (event: TransportEvent) => {
    if (connected) {
      broadcast(event);
      return;
    }
    if (event.type !== "typing") backlog = [...backlog, event];
  };

  const emitMessage = (conversationId: string, text: string) =>
    emit({
      type: "message",
      message: {
        id: crypto.randomUUID(),
        conversationId,
        author: "them",
        text,
        sentAt: Date.now(),
        status: "read",
      },
    });

  const scheduleReply = ({ conversationId }: Message) => {
    pendingReplies.get(conversationId)?.forEach(clearTimeout);

    const index = usedReplies.get(conversationId) ?? 0;
    const text = replies[conversationId]?.[index];
    const read = setTimeout(
      () => emit({ type: "read", conversationId }),
      READ_DELAY,
    );

    const answer = text
      ? [
          setTimeout(
            () => emit({ type: "typing", conversationId, typing: true }),
            TYPING_DELAY,
          ),
          setTimeout(() => {
            usedReplies.set(conversationId, index + 1);
            emitMessage(conversationId, text);
          }, REPLY_DELAY),
        ]
      : [];

    pendingReplies.set(conversationId, [read, ...answer]);
  };

  return {
    send: async (message) => {
      await new Promise((resolve) => setTimeout(resolve, LATENCY));
      if (!connected) throw new Error("No connection");
      scheduleReply(message);
    },

    subscribe: (listener) => {
      listeners.add(listener);
      const timers = ambient.map(({ conversationId, text, delay }) =>
        setTimeout(() => emitMessage(conversationId, text), delay),
      );
      return () => {
        listeners.delete(listener);
        timers.forEach(clearTimeout);
      };
    },

    setConnected: (next) => {
      connected = next;
      if (!connected) return;
      const missed = backlog;
      backlog = [];
      missed.forEach(broadcast);
    },
  };
};
