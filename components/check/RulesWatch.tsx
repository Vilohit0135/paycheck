"use client";

import { useMemo, useState } from "react";
import { Btn, Spinner } from "@/components/ui";
import { longDate } from "@/lib/format";
import { CITIES } from "@/lib/rates";
import { RULES_LIBRARY_DATE, ruleFeed, type FeedPlace, type RuleUpdate } from "@/lib/ruleUpdates";
import type { Job } from "./jobs";
import { LocationRulesNote, StateRulesNote } from "./LocationRules";
import { todayIso } from "./shared";
import { HereNow } from "./WorkplaceStep";

const KIND: Record<RuleUpdate["kind"], { label: (u: RuleUpdate) => string; cls: string }> = {
  upcoming: { label: (u) => `Coming ${longDate(u.date!)}`, cls: "bg-mark text-ink" },
  "new-law": { label: (u) => (u.date ? `New law · ${longDate(u.date)}` : "New law"), cls: "bg-ai-bg text-ai" },
  recent: { label: (u) => `Since ${longDate(u.date!)}`, cls: "bg-ok-bg text-ok" },
  watch: { label: () => "Watching", cls: "bg-pending-bg text-pending" },
};

const TONE = { owed: "bg-owed", ok: "bg-ok", info: "bg-ink-soft/50" };

function UpdateItem({ u }: { u: RuleUpdate }) {
  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className={`rounded-full px-2.5 py-0.5 ${KIND[u.kind].cls}`}>{KIND[u.kind].label(u)}</span>
        <span className="text-ink-soft">{u.area}</span>
      </div>
      <p className="mt-1.5 font-semibold">{u.title}</p>
      <p className="mt-0.5 text-sm text-ink-soft">{u.body}</p>
      {u.impacts.length > 0 && (
        <ul className="mt-2 space-y-1 text-sm">
          {u.impacts.map((i) => (
            <li key={i.place} className="flex items-start gap-2">
              <span className={`mt-1.5 size-2 shrink-0 rounded-full ${TONE[i.tone]}`} aria-hidden />
              <span>
                <span className="font-semibold">{i.place}:</span> <span className={i.tone === "owed" ? "text-owed" : ""}>{i.text}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/**
 * "Rules where you work", kept up to date: what's changing for California and each city the worker works in, and the
 * rules at each place. In this proof of concept the rules library is built into the app; in the product it's
 * refreshed from labor department sources and every paycheck is rechecked when a rule changes.
 */
export function RulesWatch({ jobs }: { jobs: Job[] }) {
  const today = todayIso();
  const places: FeedPlace[] = useMemo(
    () => jobs.map((j) => ({ id: j.id, name: j.workplace.name, city: j.city, employerType: j.employerType, rate: j.position.rate })),
    [jobs],
  );
  const feed = useMemo(() => ruleFeed(places, today), [places, today]);
  const areas = useMemo(() => {
    const seen = new Map<string, { job: Job; names: string[] }>();
    for (const j of jobs) {
      const key = `${j.city}|${j.employerType === "fast-food" ? "ff" : ""}|${j.city === "state" ? j.workplace.place : ""}`;
      const hit = seen.get(key);
      if (hit) hit.names.push(j.workplace.name);
      else seen.set(key, { job: j, names: [j.workplace.name] });
    }
    return [...seen.values()];
  }, [jobs]);

  const [checking, setChecking] = useState(false);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);

  function checkNow() {
    setChecking(true);
    // Demo: the rules library ships with this proof of concept, so a check finds nothing new.
    window.setTimeout(() => {
      setChecking(false);
      setCheckedAt(new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }));
    }, 1200);
  }

  const owedNow = feed.flatMap((u) => u.impacts).filter((i) => i.tone === "owed").length;

  return (
    <section id="rules" className="rounded-2xl border border-line bg-card p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Kept up to date</p>
          <h2 className="mt-1 text-[1.6rem] sm:text-[1.9rem]">Rules where you work</h2>
          <p className="mt-1 text-ink-soft">
            {jobs.length
              ? "We watch the wage rules for California and every city you work in. When one changes, your paychecks are checked against the new rule automatically."
              : "Add a workplace and this fills with the rules for its city, plus what's changing and when."}
          </p>
        </div>
        <div className="shrink-0 space-y-2 text-sm sm:text-right">
          <p className="flex items-center gap-2 sm:justify-end">
            <span className="size-2 rounded-full bg-ok" aria-hidden />
            <span className="font-semibold">Up to date</span>
            <span className="text-ink-soft">· rules library from {longDate(RULES_LIBRARY_DATE)}</span>
          </p>
          <Btn variant="secondary" size="sm" onClick={checkNow} disabled={checking}>
            {checking ? <Spinner /> : "↻"} Check for updates
          </Btn>
          {checkedAt && !checking && <p className="text-xs text-ink-soft">Checked at {checkedAt}: no new changes.</p>}
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-ink/15 bg-mark/35 px-4 py-3 text-sm">
        <span className="font-semibold">Note: this proof of concept covers California only.</span> The rules library has California&apos;s statewide rules and
        the 14 local areas with their own minimum wage. Workplaces in other states can&apos;t be added yet; other states come after the California pilot.
      </div>

      {owedNow > 0 && (
        <p className="mt-4 rounded-lg bg-owed-bg px-4 py-2.5 text-sm text-owed">
          <span className="font-semibold">
            {owedNow} rule change{owedNow === 1 ? "" : "s"} affect{owedNow === 1 ? "s" : ""} your pay.
          </span>{" "}
          See the red lines below.
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h3 className="text-[1.15rem]">What&apos;s changing</h3>
          <ul className="mt-3 divide-y divide-line-soft">
            {feed.map((u) => (
              <UpdateItem key={u.key} u={u} />
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="text-[1.15rem]">The rules at each place</h3>
          {areas.map(({ job, names }) => (
            <LocationRulesNote
              key={job.id}
              city={job.city}
              employerType={job.employerType}
              placeName={job.workplace.place}
              showState={false}
              heading={`${job.city === "state" ? job.workplace.place || "California" : CITIES[job.city].name} · ${names.join(", ")}`}
            />
          ))}
          <StateRulesNote />
          <div className="rounded-xl border border-dashed border-line p-4">
            <p className="text-sm font-semibold">Working somewhere else today?</p>
            <p className="mt-0.5 text-xs text-ink-soft">See the rules for the spot you&apos;re standing in, from your phone&apos;s location.</p>
            <div className="mt-2">
              <HereNow />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
