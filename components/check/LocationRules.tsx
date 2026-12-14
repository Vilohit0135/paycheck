"use client";

import { longDate, money } from "@/lib/format";
import { locationRules, STATE, type RuleNote } from "@/lib/localRules";
import type { CityId, EmployerType } from "@/lib/types";
import { todayIso } from "./shared";

function Status({ s }: { s: RuleNote["status"] }) {
  return s === "checked" ? (
    <span className="shrink-0 rounded-full bg-ok/10 px-2 py-0.5 text-[0.7rem] font-semibold text-ok">We check this</span>
  ) : (
    <span className="shrink-0 rounded-full bg-line-soft px-2 py-0.5 text-[0.7rem] font-semibold text-ink-soft">Good to know</span>
  );
}

function NoteList({ notes }: { notes: RuleNote[] }) {
  return (
    <ul className="divide-y divide-line-soft">
      {notes.map((n) => (
        <li key={n.title} className="py-2.5">
          <div className="flex items-start justify-between gap-3">
            <span className="font-semibold">{n.title}</span>
            <Status s={n.status} />
          </div>
          <p className="mt-0.5 text-xs text-ink-soft">{n.body}</p>
        </li>
      ))}
    </ul>
  );
}

/** The wage rules at one work location: minimum wage, local rules, and the California rules that apply everywhere. */
export function LocationRulesNote({
  city,
  employerType = "restaurant",
  placeName,
  heading,
  showState = true,
  className = "",
}: {
  city: CityId;
  employerType?: EmployerType;
  placeName?: string;
  heading?: string;
  showState?: boolean;
  className?: string;
}) {
  const r = locationRules(city, employerType, todayIso(), placeName);
  const local = r.notes.filter((n) => n.scope === "local");
  const state = r.notes.filter((n) => n.scope === "state");
  return (
    <div className={`rounded-xl border border-line bg-paper p-4 text-sm ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-semibold">{heading ?? `Work rules in ${r.area}`}</p>
        <p>
          Minimum wage <span className="font-mono text-base font-semibold">{money(r.minimum)}</span>
        </p>
      </div>
      {r.next && (
        <p className="mt-0.5 text-xs text-ink-soft">
          Rises to {money(r.next.rate)} on {longDate(r.next.date)}. Applied automatically.
        </p>
      )}
      <p className="mt-3 text-xs font-semibold tracking-wide text-ink-soft uppercase">Local rules here</p>
      <NoteList notes={local} />
      {showState && (
        <details className="mt-1">
          <summary className="cursor-pointer text-xs font-semibold tracking-wide text-ink-soft uppercase">California rules everywhere ({state.length})</summary>
          <NoteList notes={state} />
        </details>
      )}
    </div>
  );
}

/** The California rules that apply at every workplace in the state. */
export function StateRulesNote({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-xl border border-line bg-paper p-4 text-sm ${className}`}>
      <p className="font-semibold">California: rules at every job</p>
      <p className="mt-0.5 text-xs text-ink-soft">These apply wherever you work in the state, on top of any city rules.</p>
      <NoteList notes={STATE} />
    </div>
  );
}
