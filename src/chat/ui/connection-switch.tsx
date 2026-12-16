import clsx from "clsx";
import { useChat } from "../model/chat";

export const ConnectionSwitch = () => {
  const connected = useChat((state) => state.connected);
  const setConnected = useChat((state) => state.setConnected);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={!connected}
      onClick={() => setConnected(!connected)}
      className="flex w-full items-center justify-between gap-3 border-t border-line px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-left text-[0.9375rem] -outline-offset-2 hover:bg-thread"
    >
      <span>
        Simulate lost connection
        <span className="block text-sm text-muted">Demo control</span>
      </span>
      <span
        className={clsx(
          "flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors",
          connected ? "bg-muted" : "bg-danger",
        )}
      >
        <span
          className={clsx(
            "size-5 rounded-full bg-surface transition-transform",
            !connected && "translate-x-4",
          )}
        />
      </span>
    </button>
  );
};
