# Workshop inbox

> The current version of this chat lives in [frontend-cases](https://github.com/creator-woow/frontend-cases/tree/main/src/widgets/chat). This repository keeps the first version.

A responsive customer chat for a fictional bike workshop. Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4 and Zustand.

**[Open the live demo](https://creator-woow.github.io/chat-demo/)**

This is a frontend demo. There is no server: customer replies and connection loss are simulated in the browser, and data resets on reload. All people and repairs are made up.

## What to try

1. Open Marta's conversation and reply. The message appears at once, then changes to sent and read, and a reply arrives.
2. Turn on **Simulate lost connection** and send two messages. They stay in the thread as not sent. Turn it off and they go out in the original order.
3. Scroll up and wait for a reply. Your position stays put and a button counts what you missed.
4. Resize the window. Phones show one screen at a time, tablets show two columns, wide screens add repair details.

## What it covers

- Optimistic sending, delivery statuses, retry and automatic resend
- Protection against messages delivered twice
- Unread counters and a divider that marks where new messages start
- Drafts saved per conversation while the page is open
- Search by customer, bike, repair number or message text
- Conversations in the URL, so the browser Back button works
- Keyboard support, screen reader labels, reduced motion and dark theme

## Structure

- `src/chat/model`: state, message grouping, search and transport. It has no React components and is covered by tests.
- `src/chat/ui`: interface components.

To connect a real backend, implement the `ChatTransport` type from `src/chat/model/types.ts` with WebSocket or another protocol, then replace the mock in `src/chat/model/chat.ts`.

## Run

```
npm install
npm run dev
```

Checks: `npm test`, `npm run typecheck`, `npm run lint`. `npm run build` creates a static site in `out`.
