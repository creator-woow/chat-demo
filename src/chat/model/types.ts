export type Author = "me" | "them";

export type MessageStatus = "sending" | "sent" | "read" | "failed";

export type Message = {
  id: string;
  conversationId: string;
  author: Author;
  text: string;
  sentAt: number;
  status: MessageStatus;
};

export type JobStage = "Waiting" | "In repair" | "Ready" | "Collected";

export type Job = {
  number: string;
  bike: string;
  work: string[];
  stage: JobStage;
  due: string;
  price: string;
};

export type Conversation = {
  id: string;
  name: string;
  online: boolean;
  typing: boolean;
  unread: number;
  draft: string;
  job: Job;
};

export type TransportEvent =
  | { type: "message"; message: Message }
  | { type: "typing"; conversationId: string; typing: boolean }
  | { type: "read"; conversationId: string };

export type ChatTransport = {
  send: (message: Message) => Promise<void>;
  subscribe: (listener: (event: TransportEvent) => void) => () => void;
  setConnected: (connected: boolean) => void;
};
