import { describe, expect, it } from "vitest";
import { makeConversation, makeMessage } from "./fixtures";
import { buildInbox } from "./inbox";

const query = {
  conversations: {
    a: makeConversation({ id: "a", name: "Alex Reed" }),
    b: makeConversation({ id: "b", name: "Bo Larsen", unread: 1 }),
  },
  messages: {
    a: [makeMessage({ conversationId: "a", sentAt: 1, text: "Flat tyre" })],
    b: [makeMessage({ conversationId: "b", sentAt: 2, text: "New chain" })],
  },
  search: "",
  filter: "all" as const,
  activeId: null,
};

const ids = (rows: ReturnType<typeof buildInbox>) =>
  rows.map(({ conversation }) => conversation.id);

describe("buildInbox", () => {
  it("puts the latest conversation first", () => {
    expect(ids(buildInbox(query))).toEqual(["b", "a"]);
  });

  it("searches names and message text", () => {
    expect(ids(buildInbox({ ...query, search: " alex " }))).toEqual(["a"]);
    expect(ids(buildInbox({ ...query, search: "CHAIN" }))).toEqual(["b"]);
  });

  it("keeps the open conversation in the unread filter", () => {
    expect(ids(buildInbox({ ...query, filter: "unread" }))).toEqual(["b"]);
    expect(
      ids(buildInbox({ ...query, filter: "unread", activeId: "a" })),
    ).toEqual(["b", "a"]);
  });
});
