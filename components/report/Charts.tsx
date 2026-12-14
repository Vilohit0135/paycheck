"use client";

import { useState } from "react";
import { money, moneyShort, shortDate } from "@/lib/format";
import type { PastCheck } from "@/lib/sample";
import { AiBadge } from "../ui";

const STATUS_LABEL: Record<PastCheck["status"] | "current", string> = {
  recovered: "Paid back after a note",
  "note-sent": "Note sent, waiting",
  open: "Not raised yet",
  "all-correct": "All correct",
  current: "This payday",
};

export function StatTile({ label, value, note, strong }: { label: string; value: string; note?: string; strong?: boolean }) {
  return (
    <div className={`rounded-xl p-4 ${strong ? "bg-ink text-white" : "border border-line bg-card"}`}>
      <p className={`text-sm ${strong ? "text-white/70" : "text-ink-soft"}`}>{label}</p>
      <p className={`mt-1 font-display text-[1.9rem] leading-none font-bold tabular-nums ${strong ? "text-mark" : ""}`}>{value}</p>
      {note && <p className={`mt-1.5 text-xs ${strong ? "text-white/60" : "text-ink-soft"}`}>{note}</p>}
    </div>
  );
}

/** Possible underpayment found on each payday. One series, so no legend: the title says what's plotted. */
export function RunningTotal({ history, current }: { history: PastCheck[]; current: { payDate: string; amount: number } }) {
  const rows = [...history.map((h) => ({ ...h, isCurrent: false })), { ...current, status: "current" as const, top: "", isCurrent: true }];
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const max = Math.max(...rows.map((r) => r.amount), 1);
  const ceiling = Math.ceil(max / 50) * 50;
  const found = rows.reduce((n, r) => n + r.amount, 0);
  const recovered = history.filter((h) => h.status === "recovered").reduce((n, h) => n + h.amount, 0);
  const correct = rows.filter((r) => r.amount === 0).length;
  const peak = rows.reduce((best, r, i) => (r.amount > rows[best].amount ? i : best), 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile strong label={`Found since ${shortDate(rows[0].payDate)}`} value={moneyShort(found)} note={`Across ${rows.length} paydays`} />
        <StatTile label="Paid back so far" value={moneyShort(recovered)} note="After friendly notes" />
        <StatTile label="Still open" value={moneyShort(found - recovered)} note="Claim window: 3 years from each payday" />
        <StatTile label="Paydays all correct" value={`${correct} of ${rows.length}`} />
      </div>

      <figure className="rounded-2xl border border-line bg-card p-5 sm:p-6">
        <figcaption className="flex flex-wrap items-baseline justify-between gap-3">
          <span>
            <span className="block font-semibold">Possible underpayment found, by payday</span>
            <span className="text-sm text-ink-soft">Dark bar: this payday. Hover a bar for details.</span>
          </span>
          <button type="button" onClick={() => setTable((t) => !t)} className="text-sm font-semibold underline underline-offset-4">
            {table ? "Show chart" : "Show as table"}
          </button>
        </figcaption>

        {table ? (
          <table className="mt-4 w-full text-left text-sm">
            <thead className="border-b border-line text-ink-soft">
              <tr>
                <th className="py-2 font-semibold">Payday</th>
                <th className="py-2 text-right font-semibold">Found</th>
                <th className="py-2 pl-4 font-semibold">Main issue</th>
                <th className="py-2 pl-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.payDate} className="border-b border-line-soft last:border-b-0">
                  <td className="py-2">{shortDate(r.payDate)}</td>
                  <td className="py-2 text-right font-mono">{money(r.amount)}</td>
                  <td className="py-2 pl-4 text-ink-soft">{r.isCurrent ? "See the payday report" : r.top}</td>
                  <td className="py-2 pl-4">{STATUS_LABEL[r.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="relative mt-6">
            <div className="relative h-56">
              {[0, 0.5, 1].map((t) => (
                <div key={t} className="absolute inset-x-0 flex items-center gap-2" style={{ bottom: `${t * 100}%` }}>
                  <span className="w-10 shrink-0 -translate-y-1/2 text-right text-xs text-ink-soft tabular-nums">${Math.round(ceiling * t)}</span>
                  <span className="h-px flex-1 -translate-y-1/2 bg-line-soft" />
                </div>
              ))}
              <div className="absolute inset-y-0 right-0 left-12 flex items-end gap-[2px]">
                {rows.map((r, i) => {
                  const h = (r.amount / ceiling) * 100;
                  const label = r.isCurrent || i === peak;
                  return (
                    <div
                      key={r.payDate}
                      className="relative flex h-full flex-1 cursor-default flex-col items-center justify-end"
                      onMouseEnter={() => setHover(i)}
                      onMouseLeave={() => setHover(null)}
                      onFocus={() => setHover(i)}
                      onBlur={() => setHover(null)}
                      tabIndex={0}
                      aria-label={`${shortDate(r.payDate)}: ${money(r.amount)}, ${STATUS_LABEL[r.status]}`}
                    >
                      {label && r.amount > 0 && (
                        <span className="mb-1 font-mono text-xs font-semibold text-ink tabular-nums">{moneyShort(r.amount)}</span>
                      )}
                      {r.amount > 0 ? (
                        <span
                          className={`w-full max-w-6 rounded-t-[4px] ${r.isCurrent ? "bg-bar-strong" : "bg-bar"} ${hover === i ? "opacity-80" : ""}`}
                          style={{ height: `${h}%` }}
                        />
                      ) : (
                        <span className="mb-0.5 text-xs font-semibold text-ok" aria-hidden>
                          ✓
                        </span>
                      )}
                      {hover === i && (
                        <span className="pointer-events-none absolute bottom-full z-10 mb-2 w-48 rounded-lg bg-ink px-3 py-2 text-xs text-white shadow-lg">
                          <span className="block font-semibold">
                            {shortDate(r.payDate)} · {money(r.amount)}
                          </span>
                          <span className="block text-white/75">{r.isCurrent ? "This payday" : r.top}</span>
                          <span className="block text-white/75">{STATUS_LABEL[r.status]}</span>
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-2 ml-12 flex gap-[2px]">
              {rows.map((r, i) => (
                <span key={r.payDate} className={`flex-1 text-center text-[0.68rem] text-ink-soft ${i % 2 && !r.isCurrent ? "max-sm:invisible" : ""}`}>
                  {shortDate(r.payDate)}
                </span>
              ))}
            </div>
          </div>
        )}
      </figure>
    </div>
  );
}

type Group = {
  org: string;
  employer: string;
  locations: number;
  members: number;
  since: string;
  totalGap: number;
  patterns: { label: string; members: number; detail: string }[];
  aiSummary: string;
};

/** What a worker center sees: anonymous, opt-in totals. Never names. */
export function GroupView({ group }: { group: Group }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile strong label="Possible underpayment, all members" value={moneyShort(group.totalGap)} note={`Since ${group.since}`} />
        <StatTile label="Members at this employer" value={String(group.members)} note="Opt-in, anonymous" />
        <StatTile label="Locations" value={String(group.locations)} />
        <StatTile label="Repeating patterns" value={String(group.patterns.length)} note="Seen in 6 or more members" />
      </div>

      <figure className="rounded-2xl border border-line bg-card p-5 sm:p-6">
        <figcaption>
          <span className="block font-semibold">Members affected, by pattern</span>
          <span className="text-sm text-ink-soft">
            Out of {group.members} members at {group.employer}
          </span>
        </figcaption>
        <ul className="mt-5 space-y-4">
          {group.patterns.map((p) => (
            <li key={p.label} className="grid gap-1.5 sm:grid-cols-[14rem_1fr] sm:items-center sm:gap-4">
              <span>
                <span className="block text-[0.95rem] font-semibold">{p.label}</span>
                <span className="block text-xs text-ink-soft">{p.detail}</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="relative h-3.5 flex-1 rounded-r-[4px] bg-line-soft/60">
                  <span className="absolute inset-y-0 left-0 rounded-r-[4px] bg-bar-strong" style={{ width: `${(p.members / group.members) * 100}%` }} />
                </span>
                <span className="w-20 shrink-0 whitespace-nowrap font-mono text-sm tabular-nums">
                  {p.members} of {group.members}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </figure>

      <section className="rounded-2xl border border-ai/30 bg-ai-bg/40 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[1.3rem]">Pattern summary</h3>
          <AiBadge label="AI pattern finder" />
        </div>
        <p className="mt-3 text-[1.02rem] leading-relaxed">{group.aiSummary}</p>
        <p className="mt-3 text-xs text-ink-soft">
          Written by Claude from anonymous, opt-in totals. It never sees names, and workers choose whether their results count.
        </p>
      </section>
    </div>
  );
}
