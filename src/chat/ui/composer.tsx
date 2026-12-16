import type { KeyboardEvent } from "react";
import { useChat } from "../model/chat";
import type { Conversation } from "../model/types";
import { SendIcon } from "./icons";

type ComposerProps = {
  conversation: Conversation;
  onSend: () => void;
};

const quickReplies = [
  "Your bike is ready for pickup.",
  "Could you send a photo?",
  "I'll check and get back to you today.",
];

const isTouch = () => window.matchMedia("(pointer: coarse)").matches;

type QuickRepliesProps = { onPick: (text: string) => void };

const QuickReplies = ({ onPick }: QuickRepliesProps) => (
  <div
    role="group"
    aria-label="Quick replies"
    className="flex [scrollbar-width:none] gap-2 overflow-x-auto px-3 pt-3 md:px-5"
  >
    {quickReplies.map((text) => (
      <button
        key={text}
        type="button"
        onClick={() => onPick(text)}
        className="h-10 shrink-0 rounded-lg border border-line px-3 text-sm -outline-offset-2 hover:bg-thread"
      >
        {text}
      </button>
    ))}
  </div>
);

type DraftFieldProps = {
  name: string;
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
};

const DraftField = ({ name, value, onChange, onKeyDown }: DraftFieldProps) => (
  <div className="grid max-h-40 min-w-0 flex-1 overflow-y-auto rounded-2xl border border-line bg-thread *:col-start-1 *:row-start-1 *:px-3.5 *:py-2.5 *:text-base *:wrap-anywhere *:whitespace-pre-wrap focus-within:border-link">
    <div aria-hidden className="invisible">
      {`${value} `}
    </div>
    <textarea
      rows={1}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={onKeyDown}
      aria-label={`Message to ${name}`}
      placeholder="Write a message"
      className="resize-none overflow-hidden outline-none placeholder:text-muted"
    />
  </div>
);

export const Composer = ({ conversation, onSend }: ComposerProps) => {
  const setDraft = useChat((state) => state.setDraft);
  const send = useChat((state) => state.send);
  const { id, name, draft } = conversation;
  const empty = !draft.trim();

  const submit = () => {
    if (empty) return;
    send(id);
    onSend();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const sends =
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing &&
      !isTouch();
    if (!sends) return;
    event.preventDefault();
    submit();
  };

  return (
    <div className="border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]">
      {empty && <QuickReplies onPick={(text) => setDraft(id, text)} />}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="flex items-end gap-2 p-3 md:px-5"
      >
        <DraftField
          name={name}
          value={draft}
          onChange={(value) => setDraft(id, value)}
          onKeyDown={handleKeyDown}
        />
        <button
          type="submit"
          disabled={empty}
          aria-label="Send message"
          className="grid size-11.5 shrink-0 place-items-center rounded-full bg-pine text-on-pine transition-opacity disabled:cursor-default disabled:opacity-40"
        >
          <SendIcon />
        </button>
      </form>
    </div>
  );
};
