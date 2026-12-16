import type { ReactNode } from "react";
import type { Job } from "../model/types";
import { JobStageBadge } from "./job-stage-badge";

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="grid content-start gap-1">
    <dt className="text-sm text-muted">{label}</dt>
    <dd className="text-[0.9375rem]">{children}</dd>
  </div>
);

export const JobDetails = ({ job }: { job: Job }) => (
  <dl className="grid grid-cols-2 gap-x-4 gap-y-5 p-5 xl:grid-cols-1">
    <Field label="Number">
      <span className="tabular-nums">{job.number}</span>
    </Field>
    <Field label="Stage">
      <JobStageBadge stage={job.stage} />
    </Field>
    <Field label="Bike">{job.bike}</Field>
    <Field label="Pickup">{job.due}</Field>
    <Field label="Work">
      <ul className="grid gap-1">
        {job.work.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Field>
    <Field label="Price">
      <span className="text-lg font-semibold tabular-nums">{job.price}</span>
    </Field>
  </dl>
);
