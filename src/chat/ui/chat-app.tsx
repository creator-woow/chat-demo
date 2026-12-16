import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";
import { chatStore, useChat } from "../model/chat";
import { buildInbox } from "../model/inbox";
import { Inbox } from "./inbox";
import { Thread } from "./thread";

const latestConversationId = () =>
  buildInbox({ ...chatStore.getState(), search: "", filter: "all" }).at(0)
    ?.conversation.id;

const NoConversation = () => (
  <main className="hidden flex-1 place-items-center bg-thread p-8 text-muted md:grid">
    <p>Choose a conversation to read and reply.</p>
  </main>
);

export const ChatApp = () => {
  const router = useRouter();
  const requestedId = useSearchParams().get("c");
  const conversation = useChat((state) =>
    requestedId ? state.conversations[requestedId] : undefined,
  );
  const activeId = conversation?.id ?? null;
  const openedId = useChat((state) => state.activeId);

  useEffect(() => chatStore.getState().listen(), []);

  useLayoutEffect(() => {
    chatStore.getState().open(activeId);
  }, [activeId]);

  useEffect(() => {
    const isWide = window.matchMedia("(min-width: 48rem)").matches;
    const latestId = latestConversationId();
    if (!requestedId && isWide && latestId) {
      router.replace(`/?c=${latestId}`);
    }
  }, [requestedId, router]);

  return (
    <div className="flex h-dvh overflow-hidden">
      <Inbox activeId={activeId} />
      {conversation && openedId === conversation.id ? (
        <Thread key={conversation.id} conversation={conversation} />
      ) : (
        <NoConversation />
      )}
    </div>
  );
};
