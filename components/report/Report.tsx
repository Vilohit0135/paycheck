"use client";

import { useState } from "react";
import { clock, dayLabel, hm, longDate, money, shortDate } from "@/lib/format";
import type { Confidence, Finding, Report, Shift } from "@/lib/types";
import { ConfidencePill } from "../ui";

const CONF_ORDER: Confidence[] = ["strong", "presumed", "your-account", "pending-law"];
const CONF_SHORT: Record<Confidence, string> = {
  strong: "clear",
  presumed: "presumed",
  "your-account": "from your answers",
  "pending-law": "pending law",
  info: "",
};

export function ReportSummary({ report, flash }: { report: Report; flash?: boolean }) {
  const paid = report.findings.filter((f) => f.amount > 0);
  return (
    <section className="rounded-2xl border border-line bg-card p-6 shadow-[0_1px_0_#d9d5c9,0_18px_40px_-28px_rgb(16_35_28/0.4)] sm:p-8">
      <p className="text-sm text-ink-soft">
        Payday report · paid {longDate(report.payDate)} · {shortDate(report.periodStart)} to {shortDate(report.periodEnd)}
      </p>
      {paid.length ? (
        <>
          <p className="mt-3 font-display text-[1.25rem] font-semibold">Possible underpayment on this paycheck</p>
          <p className={`mt-1 font-display text-[3.4rem] leading-none font-bold tabular-nums ${flash ? "fade-in" : ""}`} key={report.total}>
            <span className="found-mark">{money(report.total)}</span>
          </p>
          <p className="mt-4 text-ink-soft">
            {paid.length} possible problem{paid.length === 1 ? "" : "s"} · {hm(report.hoursLogged)} in your log · {hm(report.hoursPaid)} paid ·
            regular rate {money(report.regularRate)}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm">
            {CONF_ORDER.map((c) => {
              const sum = report.findings.filter((f) => f.confidence === c).reduce((n, f) => n + f.amount, 0);
              if (!sum) return null;
              return (
                <li key={c} className="rounded-full border border-line px-3 py-1">
                  <span className="font-mono font-semibold">{money(sum)}</span> <span className="text-ink-soft">{CONF_SHORT[c]}</span>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <>
          <p className="mt-3 font-display text-[2.4rem] leading-tight font-bold text-ok">All correct</p>
          <p className="mt-2 text-ink-soft">Your log and paystub match every rule checked. Nice.</p>
        </>
      )}
      {report.checks.length > 0 && (
        <div className="mt-6 border-t border-line-soft pt-4">
          <p className="text-sm font-semibold">What was right</p>
          <ul className="mt-2 grid gap-x-6 gap-y-1.5 text-sm text-ink-soft sm:grid-cols-2">
            {report.checks.map((c) => (
              <li key={c.label} className="flex gap-2">
                <svg aria-hidden viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0 text-ok" fill="currentColor">
                  <path d="M7.6 13.6 4 10l-1.4 1.4 5 5L17.4 6.6 16 5.2z" />
                </svg>
                <span>
                  <span className="font-semibold text-ink">{c.label}.</span> {c.note}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export function FindingsList({ report, shifts, open: openInit }: { report: Report; shifts: Shift[]; open?: string }) {
  const [open, setOpen] = useState<string | null>(openInit ?? report.findings[0]?.id ?? null);
  return (
    <ul className="space-y-3">
      {report.findings.map((f) => (
        <FindingRow
          key={f.id}
          f={f}
          report={report}
          shifts={shifts}
          open={open === f.id}
          toggle={() => setOpen((o) => (o === f.id ? null : f.id))}
        />
      ))}
    </ul>
  );
}

function FindingRow({ f, report, shifts, open, toggle }: { f: Finding; report: Report; shifts: Shift[]; open: boolean; toggle: () => void }) {
  const related = report.shifts.filter((s) => f.shiftIds.includes(s.shiftId));
  return (
    <li className="rounded-xl border border-line bg-card">
      <button type="button" onClick={toggle} aria-expanded={open} className="flex w-full items-start justify-between gap-4 p-4 text-left sm:p-5">
        <span>
          <span className="block font-semibold">{f.title}</span>
          <span className="mt-1.5 flex flex-wrap items-center gap-2">
            <ConfidencePill c={f.confidence} />
            <span className="font-mono text-xs text-ink-soft">{f.ruleId}</span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-3">
          <span className={f.amount ? "font-mono text-[1.1rem] font-semibold tabular-nums" : "text-sm text-ink-soft"}>
            {f.amount ? money(f.amount) : "No wage amount"}
          </span>
          <svg aria-hidden viewBox="0 0 16 16" className={`size-4 text-ink-soft transition-transform ${open ? "rotate-180" : ""}`}>
            <path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="fade-in grid gap-5 border-t border-line-soft p-4 sm:p-5 md:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4">
            <p>{f.detail}</p>
            <div>
              <p className="text-sm font-semibold">The math</p>
              <p className="mt-1 font-mono text-sm text-ink-soft">{f.math}</p>
            </div>
            {related.length > 0 && related.length < report.shifts.length && (
              <div>
                <p className="text-sm font-semibold">The shifts</p>
                <ul className="mt-1 space-y-1.5 text-sm">
                  {related.map((r) => {
                    const s = shifts.find((x) => x.id === r.shiftId);
                    const why = f.family === "meal" ? r.mealIssue : f.family === "rest" ? r.restIssue : null;
                    return (
                      <li key={r.shiftId}>
                        <span className="font-semibold">{dayLabel(r.date)}</span>
                        {s && (
                          <span className="text-ink-soft">
                            {" "}
                            · {clock(s.start)} to {clock(s.end)}
                          </span>
                        )}
                        {why && <span className="block text-ink-soft">{why}</span>}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
          <div className="rounded-lg bg-paper p-4">
            <p className="text-sm font-semibold">The rule: {f.rule.name}</p>
            <p className="mt-1 text-sm text-ink-soft">{f.rule.summary}</p>
            <p className="mt-2 text-xs text-ink-soft">{f.rule.cite}</p>
          </div>
        </div>
      )}
    </li>
  );
}

const SOURCE_LABEL: Record<Shift["source"], string> = {
  auto: "Location reminder",
  tap: "Tapped in",
  edit: "Edited, original kept",
  screenshot: "Read by AI",
};

export function ShiftTable({
  shifts,
  report,
  onAnswerRest,
}: {
  shifts: Shift[];
  report: Report;
  onAnswerRest?: (shiftId: string, breaks: number) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-card">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="border-b border-line text-ink-soft">
          <tr>
            {["Day", "In", "Meal", "Out", "Worked", "Overtime", "Rest breaks", "Flags", "Logged by"].map((h) => (
              <th key={h} scope="col" className="px-3 py-2.5 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shifts.map((s) => {
            const r = report.shifts.find((x) => x.shiftId === s.id);
            if (!r) return null;
            const ot = r.overtime + r.doubletime;
            return (
              <tr key={s.id} className="border-b border-line-soft align-top last:border-b-0">
                <th scope="row" className="px-3 py-2.5 font-semibold whitespace-nowrap">
                  {dayLabel(s.date)}
                </th>
                <td className="px-3 py-2.5 font-mono whitespace-nowrap">{clock(s.start)}</td>
                <td className="px-3 py-2.5 font-mono whitespace-nowrap">
                  {s.meals.length ? s.meals.map((m) => `${clock(m.start)}–${clock(m.end)}`).join(", ") : s.mealWaived ? "Waived" : "None"}
                </td>
                <td className="px-3 py-2.5 font-mono whitespace-nowrap">{clock(s.end)}</td>
                <td className="px-3 py-2.5 font-mono">{hm(r.workedHours)}</td>
                <td className="px-3 py-2.5 font-mono">{ot ? hm(ot) : "–"}</td>
                <td className="px-3 py-2.5">
                  {s.restBreaks == null ? (
                    onAnswerRest ? (
                      <span className="flex flex-wrap items-center gap-1">
                        <span className="mr-1 text-presumed">How many?</span>
                        {Array.from({ length: r.restRequired + 1 }, (_, n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => onAnswerRest(s.id, n)}
                            className="rounded-md border border-line px-2 py-0.5 font-mono hover:border-ink"
                          >
                            {n}
                          </button>
                        ))}
                      </span>
                    ) : (
                      <span className="text-presumed">Not answered</span>
                    )
                  ) : (
                    <span className="font-mono">
                      {s.restBreaks} of {r.restRequired}
                    </span>
                  )}
                </td>
                <td className="px-3 py-2.5">
                  <span className="flex flex-col gap-1">
                    {r.mealIssue && <span className="w-fit rounded-full bg-presumed-bg px-2 py-0.5 text-xs font-semibold text-presumed">Late meal</span>}
                    {r.restIssue && <span className="w-fit rounded-full bg-presumed-bg px-2 py-0.5 text-xs font-semibold text-presumed">Missed rest</span>}
                    {ot > 0 && <span className="w-fit rounded-full bg-line-soft px-2 py-0.5 text-xs font-semibold text-ink-soft">Daily overtime</span>}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-ink-soft">
                  {SOURCE_LABEL[s.source]}
                  {s.note && <span className="block text-xs">{s.note}</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
