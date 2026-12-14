"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AiStatus, Btn } from "@/components/ui";
import { money, shortDate } from "@/lib/format";
import { locationRules } from "@/lib/localRules";
import { ruleFeed } from "@/lib/ruleUpdates";
import { CITIES } from "@/lib/rates";
import type { Report } from "@/lib/types";
import { AllJobsHours } from "./AllJobs";
import { hasPosition, isComplete, resumeStep, type Job, type JobStep } from "./jobs";
import { RulesWatch } from "./RulesWatch";
import { todayIso } from "./shared";
import { WorkplaceMap } from "./WorkplaceMap";

const LA = { lng: -118.3287, lat: 34.0928 };

const NEXT_LABEL: Record<JobStep, string> = {
  position: "Add your position and pay rate",
  pay: "Connect payroll or add a paystub",
  hours: "Add your hours",
  report: "",
};

const SETUP = [
  { label: "Workplace", done: () => true },
  { label: "Position", done: hasPosition },
  { label: "Pay", done: (j: Job) => Boolean(j.stub) },
  { label: "Hours", done: (j: Job) => j.shifts.length > 0 },
];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const areaName = (j: Job) => (j.city === "state" ? "California statewide" : CITIES[j.city].name);

function useWide() {
  return useSyncExternalStore(
    (cb) => {
      const q = window.matchMedia("(min-width: 1024px)");
      q.addEventListener("change", cb);
      return () => q.removeEventListener("change", cb);
    },
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => true,
  );
}

function Status({ job, report }: { job: Job; report: Report | null }) {
  if (report) {
    return report.total > 0 ? (
      <span className="font-mono text-[0.95rem] font-semibold text-owed">{money(report.total)}</span>
    ) : (
      <span className="rounded-full bg-ok-bg px-2 py-0.5 text-xs font-semibold text-ok">✓ All correct</span>
    );
  }
  const done = SETUP.filter((s) => s.done(job)).length;
  return <span className="rounded-full bg-presumed-bg px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-presumed">Setup {done}/4</span>;
}

function PanelCard({
  job,
  n,
  report,
  on,
  onFocus,
  onOpen,
  onRemove,
  cardRef,
}: {
  job: Job;
  n: number;
  report: Report | null;
  on: boolean;
  onFocus: () => void;
  onOpen: () => void;
  onRemove: () => void;
  cardRef: (el: HTMLLIElement | null) => void;
}) {
  const rules = locationRules(job.city, job.employerType, todayIso(), job.workplace.place);
  const problems = report ? report.findings.filter((f) => f.amount > 0).length : 0;
  return (
    <li ref={cardRef} className={`rounded-xl border transition ${on ? "border-ink bg-card shadow-md" : "border-line bg-card/80 hover:border-ink/40 hover:bg-card"}`}>
      <button type="button" onClick={onFocus} aria-expanded={on} className="flex w-full items-center gap-3 p-3 text-left">
        <span className={`grid size-8 shrink-0 place-items-center rounded-full font-mono text-sm font-bold ${on ? "bg-mark text-ink ring-2 ring-ink" : "bg-ink text-mark"}`}>{n}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{job.workplace.name}</span>
          <span className="block truncate text-xs text-ink-soft">
            {job.position.title ? `${job.position.title} · ` : ""}
            {areaName(job)}
          </span>
        </span>
        <Status job={job} report={report} />
      </button>

      {on && (
        <div className="fade-in space-y-3 border-t border-line-soft px-3 pt-3 pb-3.5 text-sm">
          <p className="text-ink-soft">{job.workplace.address}</p>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-paper p-2.5">
              <p className="text-[0.7rem] font-semibold tracking-wide text-ink-soft uppercase">Your rate</p>
              <p className="font-mono font-semibold">{job.position.rate ? `${money(job.position.rate)}/hr` : "Not added yet"}</p>
            </div>
            <div className="rounded-lg bg-paper p-2.5">
              <p className="text-[0.7rem] font-semibold tracking-wide text-ink-soft uppercase">Minimum here</p>
              <p className={`font-mono font-semibold ${job.position.rate && job.position.rate < rules.minimum ? "text-owed" : ""}`}>{money(rules.minimum)}/hr</p>
            </div>
          </div>

          {report ? (
            <div className="rounded-lg bg-paper p-2.5">
              <p className="text-[0.7rem] font-semibold tracking-wide text-ink-soft uppercase">
                Last paycheck · {shortDate(job.stub!.periodStart)} to {shortDate(job.stub!.periodEnd)}
              </p>
              {report.total > 0 ? (
                <p className="mt-0.5">
                  <span className="font-mono font-semibold text-owed">{money(report.total)}</span> possible underpayment · {plural(problems, "problem")}
                </p>
              ) : (
                <p className="mt-0.5 font-semibold text-ok">Everything checked out.</p>
              )}
            </div>
          ) : (
            <div>
              <div className="flex gap-1.5" aria-label={`Setup ${SETUP.filter((s) => s.done(job)).length} of 4 done`}>
                {SETUP.map((s) => (
                  <span key={s.label} className="flex-1">
                    <span className={`block h-1.5 rounded-full ${s.done(job) ? "bg-ok" : "bg-line"}`} />
                    <span className={`mt-1 block text-[0.68rem] ${s.done(job) ? "text-ok" : "text-ink-soft"}`}>{s.label}</span>
                  </span>
                ))}
              </div>
              <p className="mt-2 text-ink-soft">
                Next: <span className="font-semibold text-ink">{NEXT_LABEL[resumeStep(job)]}</span>
              </p>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <Btn size="sm" onClick={onOpen}>
              {report ? "See paycheck check →" : "Resume setup →"}
            </Btn>
            <button
              type="button"
              className="text-xs text-ink-soft underline hover:text-owed"
              onClick={() => {
                if (window.confirm(`Remove ${job.workplace.name} and everything added for it?`)) onRemove();
              }}
            >
              Remove
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

/** The main workplace dashboard: a full-screen map of every job, a panel listing them, and the rules where they are. */
export function WorkplacesHome({
  jobs,
  reports,
  onAdd,
  onOpen,
  onRemove,
  onReset,
}: {
  jobs: Job[];
  reports: { job: Job; report: Report }[];
  onAdd: () => void;
  onOpen: (id: string) => void;
  onRemove: (id: string) => void;
  onReset: () => void;
}) {
  const [focusId, setFocusId] = useState<string | null>(null);
  const wide = useWide();
  const cards = useRef<Record<string, HTMLLIElement | null>>({});
  const saved = useMemo(() => jobs.map((j) => j.workplace), [jobs]);
  const padding = useMemo(
    () =>
      wide
        ? { topLeft: [470, 90] as [number, number], bottomRight: [240, 90] as [number, number] }
        : { topLeft: [40, 60] as [number, number], bottomRight: [170, 50] as [number, number] },
    [wide],
  );
  const focusIndex = focusId ? jobs.findIndex((j) => j.id === focusId) : -1;
  const reportFor = (id: string) => reports.find((r) => r.job.id === id)?.report ?? null;
  const total = reports.reduce((n, r) => n + r.report.total, 0);
  const unfinished = jobs.filter((j) => !isComplete(j)).length;
  const updates = useMemo(() => {
    const feed = ruleFeed(
      jobs.map((j) => ({ id: j.id, name: j.workplace.name, city: j.city, employerType: j.employerType, rate: j.position.rate })),
      todayIso(),
    );
    const hurts = (u: (typeof feed)[number]) => u.impacts.some((i) => i.tone === "owed");
    return [...feed.filter(hurts), ...feed.filter((u) => !hurts(u))].slice(0, 3);
  }, [jobs]);

  function focus(id: string | null) {
    setFocusId(id);
    if (id) window.setTimeout(() => cards.current[id]?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 50);
  }

  return (
    <>
      <section className="relative isolate lg:h-[calc(100svh-70px)] lg:min-h-[620px]">
        <WorkplaceMap
          center={saved[0] ?? LA}
          selected={null}
          saved={saved}
          focus={focusIndex >= 0 ? focusIndex : null}
          onSavedClick={(i) => focus(jobs[i].id)}
          labels
          padding={padding}
          framed={false}
          hint={false}
          className="h-[52svh] lg:absolute lg:inset-0 lg:h-full"
        />

        <div className="pointer-events-none absolute top-4 right-16 z-[600] hidden items-center gap-2 lg:flex">
          <span className="rounded-full border border-line bg-card/95 px-3 py-1 text-xs font-semibold shadow-sm">California only · proof of concept</span>
          <span className="pointer-events-auto">
            <AiStatus />
          </span>
        </div>

        <aside className="relative z-[600] mx-auto -mt-8 max-w-xl px-3 lg:absolute lg:top-5 lg:bottom-5 lg:left-5 lg:mx-0 lg:mt-0 lg:w-[420px] lg:max-w-none lg:px-0">
          <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper/95 shadow-[0_16px_48px_rgba(16,35,28,0.22)] backdrop-blur">
            <div className="border-b border-line-soft px-5 pt-5 pb-4">
              <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Your dashboard</p>
              <h1 className="mt-0.5 text-[1.75rem] leading-tight">Your workplaces</h1>
              {jobs.length === 0 ? (
                <p className="mt-1.5 text-sm text-ink-soft">Add the place you work. Its address decides which minimum wage and local rules your paycheck is checked against.</p>
              ) : reports.length > 0 ? (
                <div className="mt-3 rounded-xl bg-ink px-4 py-3 text-white">
                  <p className="text-[0.7rem] font-semibold tracking-wide text-white/60 uppercase">This pay period{reports.length > 1 ? `, ${reports.length} jobs` : ""}</p>
                  <p className="font-display text-[1.6rem] leading-tight font-bold">
                    <span className="text-mark">{money(total)}</span> <span className="text-[1rem] font-semibold">possible underpayment</span>
                  </p>
                  {unfinished > 0 && <p className="mt-0.5 text-xs text-white/70">{plural(unfinished, "workplace")} still being set up</p>}
                </div>
              ) : (
                <p className="mt-1.5 text-sm text-presumed">
                  {plural(unfinished, "workplace")} still being set up. Finish one to see its paycheck check.
                </p>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
              {jobs.length === 0 ? (
                <ol className="space-y-2 px-2 py-1 text-sm">
                  {["Pin your workplace on the map", "Your position and pay rate", "Connect payroll or snap a paystub", "Your hours", "Your paycheck check"].map((s, i) => (
                    <li key={s} className="flex items-center gap-3">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-line-soft font-mono text-xs">{i + 1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
              ) : (
                <>
                  <div className="flex items-center justify-between px-1 pb-2 text-xs text-ink-soft">
                    <span>{plural(jobs.length, "workplace")} · tap one to see it on the map</span>
                    {focusId && (
                      <button type="button" className="font-semibold underline" onClick={() => focus(null)}>
                        Show all
                      </button>
                    )}
                  </div>
                  <ul className="space-y-2">
                    {jobs.map((j, i) => (
                      <PanelCard
                        key={j.id}
                        job={j}
                        n={i + 1}
                        report={reportFor(j.id)}
                        on={j.id === focusId}
                        onFocus={() => focus(j.id === focusId ? null : j.id)}
                        onOpen={() => onOpen(j.id)}
                        onRemove={() => {
                          if (j.id === focusId) setFocusId(null);
                          onRemove(j.id);
                        }}
                        cardRef={(el) => {
                          cards.current[j.id] = el;
                        }}
                      />
                    ))}
                  </ul>
                </>
              )}

              <div className="mt-5 px-1">
                <div className="flex items-baseline justify-between">
                  <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Rule updates where you work</p>
                  <a href="#rules" className="text-xs font-semibold underline">
                    All
                  </a>
                </div>
                <ul className="mt-2 space-y-2">
                  {updates.map((u) => {
                    const owed = u.impacts.filter((i) => i.tone === "owed");
                    return (
                      <li key={u.key}>
                        <a href="#rules" className={`block rounded-lg border p-2.5 text-sm hover:border-ink/40 ${owed.length ? "border-owed/30 bg-owed-bg" : "border-line-soft bg-card/70"}`}>
                          <span className="block text-[0.7rem] font-semibold text-ink-soft">
                            {u.kind === "upcoming" ? `Coming ${shortDate(u.date!)}` : u.kind === "recent" ? `Since ${shortDate(u.date!)}` : u.kind === "new-law" ? "New law" : "Watching"} · {u.area}
                          </span>
                          <span className="block font-semibold leading-snug">{u.title}</span>
                          {owed.length > 0 && <span className="mt-0.5 block text-xs text-owed">{owed.map((o) => `${o.place}: ${o.text}`).join(" ")}</span>}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div className="space-y-2 border-t border-line-soft p-3">
              <button
                type="button"
                onClick={onAdd}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-mark px-4 py-3 font-semibold text-ink shadow-[0_0_0_4px_rgba(205,245,100,0.35)] transition hover:brightness-95"
              >
                <span className="text-lg leading-none">+</span> Add a workplace
              </button>
              <a href="#rules" className="block text-center text-xs font-semibold text-ink-soft hover:text-ink">
                Rules where you work ↓
              </a>
            </div>
          </div>
        </aside>
      </section>

      <div className="mx-auto w-full max-w-6xl space-y-8 px-5 pt-12 pb-16">
        <AllJobsHours jobs={jobs} />
        <RulesWatch jobs={jobs} />
        {jobs.length > 0 && (
          <p className="text-xs text-ink-soft">
            Your workplaces are saved in this browser only.{" "}
            <button
              type="button"
              className="underline"
              onClick={() => {
                if (window.confirm("Remove all workplaces and start over?")) {
                  setFocusId(null);
                  onReset();
                }
              }}
            >
              Start over
            </button>
          </p>
        )}
      </div>
    </>
  );
}
