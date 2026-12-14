"use client";

import { useState } from "react";

type Key = "workers" | "adoption" | "revenue" | "found";
type Input = { key: Key; label: string; hint: string; min: number; max: number; step: number; format: (v: number) => string };

const INPUTS: Input[] = [
  {
    key: "workers",
    label: "Hourly workers in scope",
    hint: "2.1M is California retail and restaurant (our estimate from BLS). 9.6M is all California hourly workers.",
    min: 1,
    max: 20,
    step: 0.1,
    format: (v) => `${v.toFixed(1)}M`,
  },
  { key: "adoption", label: "Share using it by year 3", hint: "Mostly enrolled through worker centers and unions", min: 0.5, max: 15, step: 0.5, format: (v) => `${v}%` },
  {
    key: "revenue",
    label: "Revenue per active worker per year",
    hint: "Worker-group licenses plus paid actions. Free to workers.",
    min: 6,
    max: 60,
    step: 1,
    format: (v) => `$${v}`,
  },
  {
    key: "found",
    label: "Possible underpayment found per worker per year",
    hint: "Our example worker: $619 in 12 paydays",
    min: 100,
    max: 1500,
    step: 50,
    format: (v) => `$${v.toLocaleString("en-US")}`,
  },
];

const fmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
function money(v: number) {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  return `$${fmt.format(v)}`;
}
function people(v: number) {
  if (v >= 1e6) return `${(v / 1e6).toFixed(2)}M`;
  return fmt.format(v);
}

/** A bottom-up model the reader can change. Every default is an assumption, and the page says so. */
export function MarketModel() {
  const [v, setV] = useState<Record<Key, number>>({ workers: 2.1, adoption: 3, revenue: 24, found: 450 });
  const users = v.workers * 1e6 * (v.adoption / 100);
  const revenue = users * v.revenue;
  const surfaced = users * v.found;

  return (
    <div className="grid gap-8 rounded-2xl border border-line bg-card p-6 sm:p-8 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-6">
        {INPUTS.map((i) => (
          <label key={i.key} className="block">
            <span className="flex items-baseline justify-between gap-4">
              <span className="font-semibold">{i.label}</span>
              <span className="font-display text-[1.35rem] font-bold tabular-nums">{i.format(v[i.key])}</span>
            </span>
            <input
              type="range"
              min={i.min}
              max={i.max}
              step={i.step}
              value={v[i.key]}
              onChange={(e) => setV((p) => ({ ...p, [i.key]: Number(e.target.value) }))}
              className="mt-2 w-full accent-ink"
              aria-describedby={`${i.key}-hint`}
            />
            <span id={`${i.key}-hint`} className="text-sm text-ink-soft">
              {i.hint}
            </span>
          </label>
        ))}
      </div>

      <div className="flex flex-col justify-between gap-6 rounded-xl bg-ink p-6 text-white">
        <dl className="space-y-5">
          <div>
            <dt className="text-white/70">Active workers</dt>
            <dd className="font-display text-[2rem] leading-tight font-bold tabular-nums">{people(users)}</dd>
          </div>
          <div>
            <dt className="text-white/70">Annual revenue</dt>
            <dd className="font-display text-[2.6rem] leading-tight font-bold text-mark tabular-nums">{money(revenue)}</dd>
          </div>
          <div>
            <dt className="text-white/70">Wages surfaced for workers each year</dt>
            <dd className="font-display text-[2rem] leading-tight font-bold tabular-nums">{money(surfaced)}</dd>
          </div>
        </dl>
        <p className="text-sm text-white/65">
          Every input is an assumption to test in diligence, not sourced data. The reference points: 80.3M US workers are paid
          hourly, 9.6M of them in California (BLS, 2024). Move the inputs to your own numbers.
        </p>
      </div>
    </div>
  );
}
