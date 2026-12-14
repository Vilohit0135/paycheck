"use client";

import { Btn, inputCls } from "@/components/ui";
import { longDate, money, round2 } from "@/lib/format";
import { locationRules } from "@/lib/localRules";
import { FAST_FOOD_RATE, minimumWage } from "@/lib/rates";
import type { EmployerType, Profile } from "@/lib/types";
import { POSITIONS, type Workplace } from "@/lib/workplace";
import { CheckRow, StepCard, todayIso, WEEKDAYS } from "./shared";

export type Position = { title: string; rate: number | null; startDate: string };

export function RulesPanel({ profile, rate, placeName }: { profile: Profile; rate: number | null; placeName?: string }) {
  const today = todayIso();
  const mw = minimumWage(profile.city, today, profile.employerType);
  const loc = locationRules(profile.city, profile.employerType, today, placeName);
  const next = loc.next;
  const r = rate ?? mw;
  const local = loc.notes.filter((n) => n.scope === "local" && n.status === "info");
  const cityName = loc.area;

  return (
    <div className="rounded-2xl border border-ink bg-card p-5 sm:p-6">
      <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">From the California rules library</p>
      <h3 className="mt-1 text-[1.35rem]">What the law gives you here</h3>
      <p className="mt-1 text-sm text-ink-soft">
        {cityName}
        {profile.employerType === "fast-food" ? ", fast-food chain" : ""}. Every check on your pay uses these numbers.
      </p>

      <dl className="mt-4 divide-y divide-line-soft text-sm">
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <dt>
            <span className="font-semibold">Minimum wage</span>
            {next && (
              <span className="block text-xs text-ink-soft">
                Rises to {money(next.rate)} on {longDate(next.date)}. We apply it automatically.
              </span>
            )}
            {profile.employerType === "fast-food" && <span className="block text-xs text-ink-soft">Fast-food chains: {money(FAST_FOOD_RATE)} statewide.</span>}
          </dt>
          <dd className="font-mono text-base font-semibold">{money(mw)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <dt>
            <span className="font-semibold">Overtime</span>
            <span className="block text-xs text-ink-soft">After 8 hours in a day or 40 in a week. Double after 12 in a day.</span>
          </dt>
          <dd className="text-right font-mono text-base font-semibold">
            {money(round2(r * 1.5))}
            <span className="block text-xs font-normal text-ink-soft">double {money(round2(r * 2))}</span>
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <dt>
            <span className="font-semibold">Late or missed meal break</span>
            <span className="block text-xs text-ink-soft">30 minutes, starting before the end of your 5th hour. Owed: 1 hour of pay, once a day.</span>
          </dt>
          <dd className="font-mono text-base font-semibold">{money(r)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <dt>
            <span className="font-semibold">Missed rest break</span>
            <span className="block text-xs text-ink-soft">10 minutes per 4 hours worked. Owed: 1 hour of pay, once a day.</span>
          </dt>
          <dd className="font-mono text-base font-semibold">{money(r)}</dd>
        </div>
        <div className="py-2.5">
          <dt className="font-semibold">Clock-in rounding</dt>
          <dd className="text-xs text-ink-soft">Must even out over time. California&apos;s Supreme Court is deciding whether it&apos;s allowed at all (Camp v. Home Depot).</dd>
        </div>
        {local.map((n) => (
          <div key={n.title} className="py-2.5">
            <dt className="flex items-start justify-between gap-3">
              <span className="font-semibold">{n.title}</span>
              <span className="shrink-0 rounded-full bg-line-soft px-2 py-0.5 text-[0.7rem] font-semibold text-ink-soft">Local · good to know</span>
            </dt>
            <dd className="mt-0.5 text-xs text-ink-soft">{n.body}</dd>
          </div>
        ))}
        <div className="py-2.5">
          <dt className="font-semibold">Time to claim</dt>
          <dd className="text-xs text-ink-soft">Usually 3 years from each payday for unpaid wages and break premiums.</dd>
        </div>
      </dl>

      {rate != null && (
        <ul className="mt-3 space-y-1 rounded-lg bg-paper p-3 text-sm">
          <CheckRow ok={rate >= mw - 0.005}>
            Your {money(rate)} an hour is {rate >= mw - 0.005 ? "at or above" : "below"} the {money(mw)} minimum here.
          </CheckRow>
          {next && rate < next.rate - 0.005 && (
            <CheckRow ok={false} warn>
              From {longDate(next.date)}, your rate must be at least {money(next.rate)}. We&apos;ll check your first paycheck after that.
            </CheckRow>
          )}
        </ul>
      )}
      <p className="mt-3 text-[0.7rem] text-ink-soft">
        Labor Code 510, 512, 226.7 and 1182.12, the IWC wage orders and local ordinances. Rates researched December 2026 and still being verified. Information, not legal advice.
      </p>
    </div>
  );
}

export function PositionStep({
  workplace,
  position,
  profile,
  onPosition,
  onProfile,
  onSample,
  onNext,
  nextLabel = "Next: check my pay",
}: {
  workplace: Workplace;
  position: Position;
  profile: Profile;
  onPosition: (p: Position) => void;
  onProfile: (p: Profile) => void;
  onSample: () => void;
  onNext: () => void;
  nextLabel?: string;
}) {
  const custom = position.title && !POSITIONS.includes(position.title);
  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <StepCard
        title="Your position"
        lead={
          <>
            At <strong className="text-ink">{workplace.name || workplace.address}</strong>. Your rate and job decide your overtime and break pay.
          </>
        }
      >
        <div className="space-y-5">
          <div>
            <span className="text-sm font-semibold">What do you do there?</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {POSITIONS.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={position.title === p}
                  onClick={() => onPosition({ ...position, title: p })}
                  className={`rounded-full border px-3 py-1 text-sm ${position.title === p ? "border-ink bg-ink text-white" : "border-line hover:border-ink-soft"}`}
                >
                  {p}
                </button>
              ))}
            </div>
            <input
              className={`${inputCls} mt-2`}
              placeholder="Something else? Type it"
              value={custom ? position.title : ""}
              onChange={(e) => onPosition({ ...position, title: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="font-semibold">Hourly rate</span>
              <span className="relative mt-1 block">
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-soft">$</span>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min={0}
                  className={`${inputCls} pl-7 font-mono`}
                  value={position.rate ?? ""}
                  placeholder="18.50"
                  onChange={(e) => onPosition({ ...position, rate: e.target.value === "" ? null : Number(e.target.value) })}
                />
              </span>
            </label>
            <label className="block text-sm">
              <span className="font-semibold">Started on</span>
              <input type="date" className={`${inputCls} mt-1`} value={position.startDate} onChange={(e) => onPosition({ ...position, startDate: e.target.value })} />
            </label>
            <label className="block text-sm">
              <span className="font-semibold">Kind of workplace</span>
              <select className={`${inputCls} mt-1`} value={profile.employerType} onChange={(e) => onProfile({ ...profile, employerType: e.target.value as EmployerType })}>
                <option value="restaurant">Restaurant or café</option>
                <option value="retail">Store or retail</option>
                <option value="fast-food">Fast-food chain (60+ locations)</option>
              </select>
              {workplace.categories.length > 0 && <span className="mt-1 block text-xs text-ink-soft">Suggested from the map: {workplace.categories.slice(0, 2).join(", ")}</span>}
            </label>
            <label className="block text-sm">
              <span className="font-semibold">Workweek starts on</span>
              <select className={`${inputCls} mt-1`} value={profile.workweekStart} onChange={(e) => onProfile({ ...profile, workweekStart: Number(e.target.value) })}>
                {WEEKDAYS.map((d, i) => (
                  <option key={d} value={i}>
                    {d}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-xs text-ink-soft">Not sure? It&apos;s often on your paystub. Used for weekly overtime.</span>
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="font-semibold">Your name</span>
              <input className={`${inputCls} mt-1`} value={profile.name} onChange={(e) => onProfile({ ...profile, name: e.target.value })} placeholder="Optional. Only used to sign your notes." />
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <Btn onClick={onNext} disabled={!position.title || position.rate == null || position.rate <= 0}>
              {nextLabel}
            </Btn>
            <Btn variant="secondary" onClick={onSample}>
              Fill in Maria&apos;s sample
            </Btn>
          </div>
        </div>
      </StepCard>

      <RulesPanel profile={profile} rate={position.rate} placeName={workplace.place} />
    </div>
  );
}
