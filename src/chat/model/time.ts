const DAY = 24 * 60 * 60 * 1000;

const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
});
const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long" });
const shortDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
});

const startOfDay = (at: number) => new Date(at).setHours(0, 0, 0, 0);

const daysBetween = (at: number, now: number) =>
  Math.round((startOfDay(now) - startOfDay(at)) / DAY);

export const isSameDay = (a: number, b: number) =>
  startOfDay(a) === startOfDay(b);

export const formatClock = (at: number) => clock.format(at);

export const formatDay = (at: number, now = Date.now()) => {
  const days = daysBetween(at, now);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return weekday.format(at);
  return shortDate.format(at);
};

export const formatListTime = (at: number, now = Date.now()) =>
  isSameDay(at, now) ? formatClock(at) : formatDay(at, now);
