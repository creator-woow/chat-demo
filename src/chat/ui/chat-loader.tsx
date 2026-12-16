"use client";

import dynamic from "next/dynamic";
import { ChatSkeleton } from "./chat-skeleton";

export const ChatLoader = dynamic(
  () => import("./chat-app").then(({ ChatApp }) => ChatApp),
  { ssr: false, loading: () => <ChatSkeleton /> },
);
