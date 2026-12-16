import clsx from "clsx";

type AvatarProps = {
  name: string;
  online: boolean;
  className?: string;
};

const initials = (name: string) =>
  name
    .split(" ")
    .map(([letter]) => letter)
    .slice(0, 2)
    .join("");

export const Avatar = ({ name, online, className }: AvatarProps) => (
  <span
    aria-hidden
    className={clsx(
      "relative grid size-11 shrink-0 place-items-center rounded-full border border-line bg-thread text-sm font-semibold text-link",
      className,
    )}
  >
    {initials(name)}
    {online && (
      <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-surface bg-[#2f9e6e]" />
    )}
  </span>
);
