import { useStore } from "zustand";
import { createMockTransport } from "./mock-transport";
import { createSeed, script } from "./seed";
import { createChatStore, type ChatState } from "./store";

export const chatStore = createChatStore({
  transport: createMockTransport(script),
  seed: createSeed(Date.now()),
});

export const useChat = <T>(selector: (state: ChatState) => T) =>
  useStore(chatStore, selector);
