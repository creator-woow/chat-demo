import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { Message } from "../model/types";

const BOTTOM_THRESHOLD = 48;

const sizeOf = ({ scrollHeight, clientHeight }: HTMLElement) =>
  `${scrollHeight}:${clientHeight}`;

export const useThreadScroll = (messages: Message[]) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const unreadRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(true);
  const measuredSizeRef = useRef("");
  const [seenCount, setSeenCount] = useState<number | null>(null);

  const scrollToBottom = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    pinnedRef.current = true;
    setSeenCount(null);
    scroller.scrollTop = scroller.scrollHeight;
  }, []);

  const handleScroll = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const awaitsLayout = sizeOf(scroller) !== measuredSizeRef.current;
    if (pinnedRef.current && awaitsLayout) return;
    const distance =
      scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
    const pinned = distance < BOTTOM_THRESHOLD;
    pinnedRef.current = pinned;
    setSeenCount((count) => (pinned ? null : (count ?? messages.length)));
  };

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const content = contentRef.current;
    if (!scroller || !content) return undefined;

    scroller.scrollTop = scroller.scrollHeight;
    const unreadTop = unreadRef.current?.offsetTop;
    if (unreadTop !== undefined && unreadTop < scroller.scrollTop) {
      scroller.scrollTop = unreadTop;
      pinnedRef.current = false;
    }

    const observer = new ResizeObserver(() => {
      measuredSizeRef.current = sizeOf(scroller);
      if (pinnedRef.current) scroller.scrollTop = scroller.scrollHeight;
    });
    observer.observe(scroller);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const missed =
    seenCount === null
      ? 0
      : messages.slice(seenCount).filter(({ author }) => author === "them")
          .length;

  return {
    scrollerRef,
    contentRef,
    unreadRef,
    handleScroll,
    scrollToBottom,
    away: seenCount !== null,
    missed,
  };
};
