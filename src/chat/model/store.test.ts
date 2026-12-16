import { beforeEach, describe, expect, it } from "vitest";
import { makeConversation, makeMessage } from "./fixtures";
import { createChatStore } from "./store";
import type { TransportEvent } from "./types";

const setup = () => {
  let emit: (event: TransportEvent) => void = () => undefined;
  let connected = true;
  let clock = 100;
  let nextId = 0;

  const store = createChatStore({
    transport: {
      send: async () => {
        if (!connected) throw new Error("No connection");
      },
      subscribe: (listener) => {
        emit = listener;
        return () => undefined;
      },
      setConnected: (next) => {
        connected = next;
      },
    },
    seed: {
      conversations: {
        a: makeConversation({ id: "a", unread: 1 }),
        b: makeConversation({ id: "b" }),
      },
      messages: {
        a: [
          makeMessage({ id: "a1", sentAt: 1 }),
          makeMessage({ id: "a2", sentAt: 2 }),
        ],
        b: [],
      },
    },
    now: () => (clock += 1),
    createId: () => `local-${(nextId += 1)}`,
  });

  store.getState().listen();

  return {
    get: store.getState,
    emit: (event: TransportEvent) => emit(event),
    write: (text: string) => {
      store.getState().setDraft("a", text);
      return store.getState().send("a");
    },
  };
};

describe("chat store", () => {
  let chat: ReturnType<typeof setup>;

  beforeEach(() => {
    chat = setup();
  });

  it("clears unread on open and remembers where it started", () => {
    chat.get().open("a");

    expect(chat.get().conversations.a.unread).toBe(0);
    expect(chat.get().firstUnreadId).toBe("a2");
  });

  it("counts unread only for conversations that are not open", () => {
    chat.get().open("a");
    chat.emit({ type: "message", message: makeMessage({ id: "a3" }) });
    chat.emit({
      type: "message",
      message: makeMessage({ id: "b1", conversationId: "b" }),
    });

    expect(chat.get().conversations.a.unread).toBe(0);
    expect(chat.get().conversations.b.unread).toBe(1);
  });

  it("ignores a message delivered twice", () => {
    const message = makeMessage({ id: "b1", conversationId: "b" });
    chat.emit({ type: "message", message });
    chat.emit({ type: "message", message });

    expect(chat.get().messages.b).toHaveLength(1);
    expect(chat.get().conversations.b.unread).toBe(1);
  });

  it("shows a message before the server confirms it", async () => {
    const sending = chat.write("  On it  ");

    expect(chat.get().messages.a.at(-1)).toMatchObject({
      text: "On it",
      status: "sending",
    });
    expect(chat.get().conversations.a.draft).toBe("");

    await sending;
    expect(chat.get().messages.a.at(-1)?.status).toBe("sent");
  });

  it("does not send an empty draft", async () => {
    await chat.write("   ");

    expect(chat.get().messages.a).toHaveLength(2);
  });

  it("resends failed messages in order after reconnecting", async () => {
    await chat.get().setConnected(false);
    await chat.write("First");
    await chat.write("Second");

    expect(chat.get().messages.a.slice(-2).map(({ status }) => status)).toEqual(
      ["failed", "failed"],
    );

    await chat.get().setConnected(true);

    expect(
      chat.get().messages.a.slice(-2).map(({ text, status }) => [text, status]),
    ).toEqual([
      ["First", "sent"],
      ["Second", "sent"],
    ]);
  });
});
