"use client";

import { useState } from "react";
import { AiBadge, Btn, inputCls, Notice, postJson, SparkIcon, Spinner } from "@/components/ui";
import { clock, shortDate } from "@/lib/format";
import type { SampleJob } from "@/lib/sample";
import type { AiSource, Shift } from "@/lib/types";
import { readFile, SourceTabs, StepCard, type ReadMeta, type Upload } from "./shared";

type Mode = "sample" | "timeclock" | "upload" | "paste" | "type";

function toMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

/** Employer timeclock shifts from the payroll connection, as a starting point the worker corrects. */
function timeclockShifts(sample: SampleJob): Shift[] {
  return sample.timeclock.map((t) => {
    const own = sample.shifts.find((s) => s.id === t.id);
    return { id: `t-${t.id}`, date: t.date, start: t.start, end: t.end, meals: own?.meals ?? [], restBreaks: null, source: "edit" };
  });
}

/** Side by side: what the employer's timeclock recorded, and what the worker says happened. */
function TimeclockCompare({ shifts, provider, timeclock }: { shifts: Shift[]; provider: string; timeclock: SampleJob["timeclock"] }) {
  const rows = timeclock.map((t) => {
    const mine = shifts.find((s) => s.date === t.date);
    const diff = mine ? toMin(t.start) - toMin(mine.start) + (toMin(mine.end) - toMin(t.end)) : null;
    return { t, mine, diff };
  });
  const total = rows.reduce((n, r) => n + (r.diff ?? 0), 0);
  return (
    <div className="rounded-2xl border border-line bg-card p-5">
      <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Three records, side by side</p>
      <h3 className="mt-1 text-[1.25rem]">
        {total > 0 ? `Your times show ${total} minutes more than your ${provider} timeclock` : total < 0 ? `Your times show ${-total} minutes less than the timeclock` : "Your times match the timeclock"}
      </h3>
      <p className="mt-1 text-sm text-ink-soft">
        The paystub pays what the timeclock says. If the clock rounds your punches or misses time, only your own record shows it.
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="border-b border-line text-ink-soft">
            <tr>
              <th className="py-2 pr-3 font-semibold">Day</th>
              <th className="py-2 pr-3 font-semibold">{provider} timeclock</th>
              <th className="py-2 pr-3 font-semibold">Your times</th>
              <th className="py-2 text-right font-semibold">Not on the clock</th>
            </tr>
          </thead>
          <tbody className="font-mono text-[0.8rem]">
            {rows.map(({ t, mine, diff }) => (
              <tr key={t.id} className="border-b border-line-soft last:border-b-0">
                <td className="py-1.5 pr-3 font-sans">{shortDate(t.date)}</td>
                <td className="py-1.5 pr-3">
                  {clock(t.start)} to {clock(t.end)}
                </td>
                <td className="py-1.5 pr-3">{mine ? `${clock(mine.start)} to ${clock(mine.end)}` : "—"}</td>
                <td className={`py-1.5 text-right ${diff && diff > 0 ? "font-semibold text-owed" : "text-ink-soft"}`}>{diff == null ? "—" : diff === 0 ? "0" : `${diff > 0 ? "+" : ""}${diff} min`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function HoursStep({
  shifts,
  meta,
  yearHint,
  payroll,
  workplaceName,
  sample,
  onRead,
  onChange,
  onNext,
  nextLabel = "Check my paycheck",
}: {
  shifts: Shift[];
  meta: ReadMeta | null;
  yearHint?: string;
  payroll: string | null;
  workplaceName: string;
  sample: SampleJob;
  onRead: (s: Shift[], m: ReadMeta, sample: boolean) => void;
  onChange: (s: Shift[]) => void;
  onNext: () => void;
  nextLabel?: string;
}) {
  const [mode, setMode] = useState<Mode>("sample");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function read(upload: Upload, sample = false) {
    setBusy(true);
    setError(null);
    try {
      const res = await postJson<{ shifts: Shift[]; unclear: string[]; source: AiSource }>("/api/timecard", { ...upload, yearHint });
      onRead(res.shifts, { source: res.source, unclear: res.unclear, notice: res.notice }, sample);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const options: { id: Mode; label: string; hint?: string }[] = [
    { id: "sample", label: "My own log", hint: "sample" },
    ...(payroll ? [{ id: "timeclock" as Mode, label: "Start from my timeclock" }] : []),
    { id: "upload", label: "Screenshot" },
    { id: "paste", label: "Paste text" },
    { id: "type", label: "Type them in" },
  ];
  const unanswered = shifts.filter((s) => s.restBreaks == null).length;

  return (
    <div className="space-y-6">
      <StepCard
        title="The hours you actually worked"
        badge={<AiBadge label="AI timecard reader" />}
        lead={
          <>
            Your paystub shows what you were paid for. Your own times at {workplaceName} show what you worked, including when meals started and
            whether you got your breaks. Going forward the app builds this log for you, one tap per shift.
          </>
        }
      >
        <SourceTabs value={mode} onChange={setMode} options={options} />
        <div className="mt-4">
          {mode === "sample" && (
            <div className="space-y-3">
              <pre className="max-h-48 overflow-auto rounded-lg border border-line bg-paper p-3 font-mono text-[0.7rem] leading-5">{sample.timecardText}</pre>
              <Btn onClick={() => read({ text: sample.timecardText }, true)} disabled={busy}>
                {busy ? <Spinner /> : <SparkIcon />} Read my sample log
              </Btn>
            </div>
          )}
          {mode === "timeclock" && payroll && (
            <div className="space-y-3">
              <p className="text-sm text-ink-soft">
                We pulled {sample.timeclock.length} shifts from your {payroll} timeclock. Start from those, then fix any time that&apos;s wrong
                and fill in your breaks.
              </p>
              <Btn variant="secondary" onClick={() => onRead(timeclockShifts(sample), { source: "demo", unclear: [] }, true)}>
                Use my timeclock as a starting point
              </Btn>
            </div>
          )}
          {mode === "upload" && (
            <label className="block cursor-pointer rounded-xl border-2 border-dashed border-line p-8 text-center hover:border-ink-soft">
              <span className="block font-semibold">{busy ? "Reading…" : "Choose a screenshot of your timecard or schedule"}</span>
              <span className="mt-1 block text-sm text-ink-soft">From apps like When I Work, Homebase, Deputy or 7shifts. Needs Claude connected.</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
                className="sr-only"
                disabled={busy}
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) await read(await readFile(f));
                  e.target.value = "";
                }}
              />
            </label>
          )}
          {mode === "paste" && (
            <div className="space-y-3">
              <textarea
                className={`${inputCls} min-h-40 font-mono text-xs`}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={"Mon 12/7 in 9:58a, lunch 2:00-2:30, out 6:30p, 2 breaks\n…"}
              />
              <Btn onClick={() => read({ text })} disabled={busy || !text.trim()}>
                {busy ? <Spinner /> : <SparkIcon />} Read it
              </Btn>
            </div>
          )}
          {mode === "type" && !shifts.length && (
            <Btn
              variant="secondary"
              onClick={() =>
                onChange([{ id: `m${Date.now()}`, date: "", start: "09:00", end: "17:30", meals: [{ start: "13:00", end: "13:30" }], restBreaks: null, source: "tap" }])
              }
            >
              Add my first shift
            </Btn>
          )}
        </div>
        {error && (
          <div className="mt-3">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        {meta && shifts.length > 0 && (
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
            {shifts.length} shifts{meta.source === "claude" ? " read by" : ""} {meta.source === "claude" && <AiBadge source={meta.source} />}
            {meta.unclear.length > 0 && <span className="text-presumed">Check: {meta.unclear.join("; ")}</span>}
          </p>
        )}
      </StepCard>

      {payroll && shifts.length > 0 && <TimeclockCompare shifts={shifts} provider={payroll} timeclock={sample.timeclock} />}

      {shifts.length > 0 && (
        <section className="fade-in space-y-3">
          {unanswered > 0 && (
            <Notice>
              <strong>Fill in the rest breaks column for {unanswered} shift{unanswered === 1 ? "" : "s"}.</strong> Rest breaks never show on a
              timecard, so only you know. Missed rest breaks are the most common violation in California.
            </Notice>
          )}
          <ShiftEditor shifts={shifts} onChange={onChange} />
          <Btn onClick={onNext} disabled={shifts.some((s) => !s.date)}>
            {nextLabel}
          </Btn>
        </section>
      )}
    </div>
  );
}

function ShiftEditor({ shifts, onChange }: { shifts: Shift[]; onChange: (s: Shift[]) => void }) {
  const set = (id: string, patch: Partial<Shift>) => onChange(shifts.map((s) => (s.id === id ? { ...s, ...patch, source: s.source === "screenshot" ? "edit" : s.source } : s)));
  const cell = "rounded-md border border-line bg-card px-2 py-1 font-mono text-sm focus:border-ink focus:outline-none";
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-card">
      <table className="w-full min-w-[860px] text-left text-sm">
        <thead className="border-b border-line text-ink-soft">
          <tr>
            {["Date", "In", "Meal start", "Meal end", "Out", "Rest breaks", "Meal waived", ""].map((h) => (
              <th key={h} className="px-3 py-2.5 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shifts.map((s) => {
            const meal = s.meals[0];
            return (
              <tr key={s.id} className="border-b border-line-soft last:border-b-0">
                <td className="px-3 py-2">
                  <input type="date" className={cell} value={s.date} onChange={(e) => set(s.id, { date: e.target.value })} aria-label="Date" />
                </td>
                <td className="px-3 py-2">
                  <input type="time" className={cell} value={s.start} onChange={(e) => set(s.id, { start: e.target.value })} aria-label="Clock in" />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="time"
                    className={cell}
                    value={meal?.start ?? ""}
                    onChange={(e) =>
                      set(s.id, { meals: e.target.value ? [{ start: e.target.value, end: meal?.end ?? e.target.value }, ...s.meals.slice(1)] : s.meals.slice(1) })
                    }
                    aria-label="Meal start"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="time"
                    className={cell}
                    value={meal?.end ?? ""}
                    disabled={!meal}
                    onChange={(e) => meal && set(s.id, { meals: [{ start: meal.start, end: e.target.value }, ...s.meals.slice(1)] })}
                    aria-label="Meal end"
                  />
                </td>
                <td className="px-3 py-2">
                  <input type="time" className={cell} value={s.end} onChange={(e) => set(s.id, { end: e.target.value })} aria-label="Clock out" />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min={0}
                    max={4}
                    className={`${cell} w-16`}
                    value={s.restBreaks ?? ""}
                    placeholder="?"
                    onChange={(e) => set(s.id, { restBreaks: e.target.value === "" ? null : Number(e.target.value) })}
                    aria-label="Rest breaks"
                  />
                </td>
                <td className="px-3 py-2">
                  <input type="checkbox" className="accent-ink" checked={Boolean(s.mealWaived)} onChange={(e) => set(s.id, { mealWaived: e.target.checked })} aria-label="Meal waived" />
                </td>
                <td className="px-3 py-2 text-right">
                  <button type="button" onClick={() => onChange(shifts.filter((x) => x.id !== s.id))} className="text-sm text-ink-soft underline hover:text-owed">
                    Remove
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="border-t border-line-soft p-3">
        <button
          type="button"
          className="text-sm font-semibold underline underline-offset-4"
          onClick={() => {
            const last = shifts.at(-1);
            onChange([
              ...shifts,
              { id: `m${Date.now()}`, date: "", start: last?.start ?? "09:00", end: last?.end ?? "17:30", meals: last?.meals.slice(0, 1) ?? [], restBreaks: null, source: "tap" },
            ]);
          }}
        >
          + Add a shift
        </button>
      </div>
    </div>
  );
}
