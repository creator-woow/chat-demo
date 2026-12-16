const rows = ["a", "b", "c", "d", "e", "f"];

const SkeletonRow = () => (
  <div className="flex items-center gap-3 px-4 py-3.5">
    <div className="size-11 shrink-0 rounded-full bg-line" />
    <div className="grid flex-1 gap-2">
      <div className="h-3.5 w-2/5 rounded bg-line" />
      <div className="h-3 w-4/5 rounded bg-line" />
    </div>
  </div>
);

export const ChatSkeleton = () => (
  <div
    role="status"
    aria-label="Loading conversations"
    className="flex h-dvh bg-thread"
  >
    <div className="w-full border-line bg-surface pt-44 md:w-80 md:border-r lg:w-96">
      {rows.map((row) => (
        <SkeletonRow key={row} />
      ))}
    </div>
  </div>
);
