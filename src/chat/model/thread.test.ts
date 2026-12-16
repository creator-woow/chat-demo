import { describe, expect, it } from "vitest";
import { makeMessage } from "./fixtures";
import { buildThread } from "./thread";

const noon = new Date(2026, 4, 12, 12, 0).getTime();
const minutes = (count: number) => count * 60 * 1000;

const kinds = (items: ReturnType<typeof buildThread>) =>
  items.map(({ kind }) => kind);

describe("buildThread", () => {
  it("groups close messages from one author", () => {
    const items = buildThread(
      [
        makeMessage({ id: "1", sentAt: noon }),
        makeMessage({ id: "2", sentAt: noon + minutes(2) }),
      ],
      null,
    );

    expect(kinds(items)).toEqual(["day", "group"]);
  });

  it("starts a new group after a pause or another author", () => {
    const items = buildThread(
      [
        makeMessage({ id: "1", sentAt: noon }),
        makeMessage({ id: "2", sentAt: noon + minutes(6) }),
        makeMessage({ id: "3", sentAt: noon + minutes(7), author: "me" }),
      ],
      null,
    );

    expect(kinds(items)).toEqual(["day", "group", "group", "group"]);
  });

  it("separates days even when messages are minutes apart", () => {
    const midnight = new Date(2026, 4, 13, 0, 0).getTime();
    const items = buildThread(
      [
        makeMessage({ id: "1", sentAt: midnight - minutes(1) }),
        makeMessage({ id: "2", sentAt: midnight + minutes(1) }),
      ],
      null,
    );

    expect(kinds(items)).toEqual(["day", "group", "day", "group"]);
  });

  it("splits a group at the first unread message", () => {
    const items = buildThread(
      [
        makeMessage({ id: "1", sentAt: noon }),
        makeMessage({ id: "2", sentAt: noon + minutes(1) }),
      ],
      "2",
    );

    expect(kinds(items)).toEqual(["day", "group", "unread", "group"]);
  });
});
