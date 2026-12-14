"use client";

import { useMemo } from "react";
import { ButtonLink } from "@/components/site";
import { addDays, longDate, money } from "@/lib/format";
import type { Report } from "@/lib/types";
import type { Job } from "./jobs";
import { WorkplaceMap, ZONE_METERS } from "./WorkplaceMap";

function listNames(names: string[]): string {
  return names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

export function GoingForward({ jobs, report }: { jobs: Job[]; report: Report }) {
  const saved = useMemo(() => jobs.map((j) => j.workplace), [jobs]);
  const first = jobs[0];
  const payDate = first.stub?.payDate ?? report.payDate;
  const nextPayday = addDays(payDate, 14);
  const connected = jobs.filter((j) => j.payroll);
  const places = listNames(jobs.map((j) => j.workplace.name));

  const steps = [
    {
      when: "Every shift",
      title: jobs.length > 1 ? `Clock in at each of your ${jobs.length} workplaces` : `Clock in when you arrive at ${first.workplace.name}`,
      body: `Your phone notices when you're within ${ZONE_METERS} m of ${jobs.length > 1 ? "any of your pins" : "the pin"} and asks "Clock in?", already knowing which job it is. One tap, stored only on your account. Your employers can't edit it.`,
    },
    {
      when: "After each shift",
      title: "A 10-second question",
      body: "\"Lunch started at 2:15? How many 10-minute breaks did you get?\" This is how missed breaks get caught.",
    },
    {
      when: `Every payday · next ${longDate(nextPayday)}`,
      title: connected.length ? `Paystubs from ${listNames(connected.map((j) => j.payroll!))} arrive on their own` : "Snap each paystub",
      body:
        jobs.length > 1
          ? `Each paycheck is checked against that workplace's own city rules, and your hours across ${places} are watched for overlaps.`
          : connected.length
            ? "Checked against your hours in seconds. You get \"all correct\" or exactly what may be missing."
            : "Or connect your payroll so it comes in by itself. Checked against your hours in seconds.",
    },
    {
      when: "Over time",
      title: "Your running total and your proof",
      body: `This paycheck: ${money(report.total)} possible. Every payday adds to the total, with the shifts and rules behind it, ready if you ever need to file a claim.`,
    },
  ];

  return (
    <section className="rounded-2xl bg-ink p-5 text-white sm:p-7">
      <p className="text-xs font-semibold tracking-wide text-white/60 uppercase">Going forward</p>
      <h2 className="mt-1 text-[1.8rem] text-white">You don&apos;t have to do this again by hand</h2>
      <p className="mt-1 max-w-2xl text-white/75">This first check used what you had today. From here, the app keeps your own record and checks every paycheck.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-3">
          <WorkplaceMap center={first.workplace} selected={jobs.length === 1 ? first.workplace : null} saved={saved} interactive={false} className="h-[260px]" />
          <div className="mx-auto max-w-xs rounded-2xl border border-white/15 bg-white/10 p-3 text-sm backdrop-blur">
            <p className="text-xs text-white/60">Paycheck Guard · now</p>
            <p className="mt-0.5 font-semibold">You&apos;re at {first.workplace.name}. Clock in?</p>
            <div className="mt-2 flex gap-2">
              <span className="rounded-md bg-mark px-3 py-1 text-xs font-semibold text-ink">Clock in</span>
              <span className="rounded-md border border-white/30 px-3 py-1 text-xs">Not working</span>
            </div>
          </div>
        </div>

        <ol className="space-y-4">
          {steps.map((s, i) => (
            <li key={s.when} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-mark font-mono text-sm font-semibold text-ink">{i + 1}</span>
              <div>
                <p className="text-xs font-semibold tracking-wide text-mark uppercase">{s.when}</p>
                <p className="font-semibold">{s.title}</p>
                <p className="text-sm text-white/75">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <ButtonLink href="/example" variant="light">
          See it after six months of tracking
        </ButtonLink>
        <span className="text-sm text-white/60">In this proof of concept your workplaces are saved in this browser only. In the app youIn this proof of concept nothing is saved. In the app you&apos;d sign in with your phone number.apos;d sign in with your phone number.</span>
      </div>
    </section>
  );
}
