import clsx from "clsx";
import type { JobStage } from "../model/types";

const tones: Record<JobStage, string> = {
  Waiting: "border-line text-muted",
  "In repair": "border-transparent bg-pine-soft text-link",
  Ready: "border-transparent bg-signal text-on-signal",
  Collected: "border-line text-muted",
};

export const JobStageBadge = ({ stage }: { stage: JobStage }) => (
  <span
    className={clsx(
      "inline-block rounded-md border px-2 py-0.5 text-sm font-medium",
      tones[stage],
    )}
  >
    {stage}
  </span>
);
