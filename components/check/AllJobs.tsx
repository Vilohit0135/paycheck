"use client";

import { Btn } from "@/components/ui";
import { addDays, clock, dayOfWeek, hm, money, shortDate } from "@/lib/format";
import { CITIES } from "@/lib/rates";
import { workedMinutes } from "@/lib/rules";
import type { Report, Shift } from "@/lib/types";
import type { Job } from "./jobs";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function toMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function overlaps(a: Shift, b: Shift): boolean {
  if (a.date !== b.date) return false;
  const [as, ae] = [toMin(a.start), toMin(a.end) <= toMin(a.start) ? toMin(a.end) + 1440 : toMin(a.end)];
  const [bs, be] = [toMin(b.start), toMin(b.end) <= toMin(b.start) ? toMin(b.end) + 1440 : toMin(b.end)];
  return as < be && bs < ae;
}

/** Hours across every job, week by week, and any shifts that overlap. */
export function AllJobsHours({ jobs }: { jobs: Job[] }) {
  const withShifts = jobs.filter((j) => j.shifts.length);
  if (withShifts.length < 2) return null;

  const weeks = new Map<string, Map<string, number>>();
  for (const j of withShifts) {
    for (const s of j.shifts) {
      if (!s.date) continue;
      const week = addDays(s.date, -dayOfWeek(s.date));
      const row = weeks.get(week) ?? new Map<string, number>();
      row.set(j.id, (row.get(j.id) ?? 0) + workedMinutes(s) / 60);
      weeks.set(week, row);
    }
  }
  const rows = [...weeks.entries()].sort(([a], [b]) => a.localeCompare(b));
  const clashes: { a: Job; b: Job; sa: Shift; sb: Shift }[] = [];
  withShifts.forEach((a, i) =>
    withShifts.slice(i + 1).forEach((b) => a.shifts.forEach((sa) => b.shifts.forEach((sb) => overlaps(sa, sb) && clashes.push({ a, b, sa, sb })))),
  );
  const over40 = rows.some(([, r]) => [...r.values()].reduce((n, h) => n + h, 0) > 40);

  return (
    <section className="rounded-2xl border border-line bg-card p-5 sm:p-6">
      <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">All your jobs</p>
      <h3 className="mt-1 text-[1.35rem]">Your hours across {withShifts.length} jobs</h3>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className="border-b border-line text-ink-soft">
            <tr>
              <th className="py-2 pr-3 font-semibold">Week of</th>
              {withShifts.map((j) => (
                <th key={j.id} className="py-2 pr-3 font-semibold">
                  {j.workplace.name}
                </th>
              ))}
              <th className="py-2 text-right font-semibold">Total</th>
            </tr>
          </thead>
          <tbody className="font-mono text-[0.85rem]">
            {rows.map(([week, r]) => {
              const total = [...r.values()].reduce((n, h) => n + h, 0);
              return (
                <tr key={week} className="border-b border-line-soft last:border-b-0">
                  <td className="py-1.5 pr-3 font-sans">Sun, {shortDate(week)}</td>
                  {withShifts.map((j) => (
                    <td key={j.id} className="py-1.5 pr-3">
                      {r.get(j.id) ? hm(r.get(j.id)!) : "—"}
                    </td>
                  ))}
                  <td className={`py-1.5 text-right font-semibold ${total > 40 ? "text-presumed" : ""}`}>{hm(total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {clashes.length > 0 && (
        <ul className="mt-3 space-y-1 rounded-lg bg-owed-bg p-3 text-sm text-owed">
          {clashes.map(({ a, b, sa, sb }) => (
            <li key={`${sa.id}-${sb.id}`}>
              {shortDate(sa.date)}: your {a.workplace.name} shift ({clock(sa.start)} to {clock(sa.end)}) overlaps your {b.workplace.name} shift ({clock(sb.start)} to{" "}
              {clock(sb.end)}). Check the times: one of them is probably wrong.
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 rounded-lg bg-paper p-3 text-sm">
        <p className="font-semibold">How overtime works with two jobs</p>
        <p className="mt-1 text-ink-soft">
          Each employer owes overtime only for the hours you work for them. Hours at separate, unrelated employers aren&apos;t added together
          {over40 ? ", so going over 40 in a week across both jobs doesn't by itself mean overtime is owed" : ""}. The exception: if both jobs are
          really the same company, or they share control of your work (&quot;joint employers&quot;, common with staffing agencies), the hours can
          count together. If that might be you, ask a worker center or legal aid.
        </p>
      </div>
    </section>
  );
}

/** One line per job, and the total across all of them, at the top of the report. */
export function AllJobsSummary({
  items,
  activeId,
  onSelect,
  showSwitch = true,
}: {
  items: { job: Job; report: Report }[];
  activeId: string;
  onSelect: (id: string) => void;
  showSwitch?: boolean;
}) {
  if (items.length < 2) return null;
  const total = items.reduce((n, i) => n + i.report.total, 0);
  return (
    <section className="rounded-2xl bg-ink p-5 text-white sm:p-6">
      <p className="text-xs font-semibold tracking-wide text-white/60 uppercase">This pay period, all jobs</p>
      <p className="mt-1 font-display text-[2.2rem] leading-tight font-bold">
        <span className="text-mark">{money(total)}</span> possible underpayment
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {items.map(({ job, report }) => (
          <li key={job.id}>
            <button
              type="button"
              onClick={() => onSelect(job.id)}
              className={`w-full rounded-xl border p-4 text-left ${job.id === activeId ? "border-mark bg-white/10" : "border-white/20 hover:border-white/50"}`}
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-semibold">{job.workplace.name}</span>
                <span className="font-mono text-lg font-semibold text-mark">{money(report.total)}</span>
              </span>
              <span className="mt-1 block text-sm text-white/70">
                {job.position.title} · {CITIES[job.city].name} rules · {plural(report.findings.filter((f) => f.amount > 0).length, "possible problem")}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {showSwitch && (<div className="mt-3">
        <Btn variant="light" size="sm" onClick={() => onSelect(items.find((i) => i.job.id !== activeId)?.job.id ?? activeId)}>
          See the other job&apos;s report
        </Btn>
      </div>)}
    </section>
  );
}
