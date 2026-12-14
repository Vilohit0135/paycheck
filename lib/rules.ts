// The California rule engine. Plain, deterministic code: no AI decides what the law requires.
// Every finding carries its rule, citation and the math, so the worker (and a lawyer) can check it.
import { addDays, clock, dayOfWeek, durationWords, hm, money, round2 } from "./format";
import { CITIES, minimumWage } from "./rates";
import type { Check, Confidence, Finding, Paystub, Profile, Report, Shift, ShiftResult } from "./types";

export const RULES = {
  mw: {
    name: "Minimum wage",
    cite: "Labor Code 1182.12 and 1197; local minimum wage ordinances",
    summary: "Every hour must be paid at least the highest minimum wage that applies: state, city or industry.",
  },
  ot: {
    name: "Daily and weekly overtime",
    cite: "Labor Code 510",
    summary:
      "1.5 times the regular rate after 8 hours in a day or 40 in a week, and 2 times after 12 hours in a day. Special rules apply on the 7th day worked in a row.",
  },
  otRate: {
    name: "Overtime rate",
    cite: "Labor Code 510; Alvarado v. Dave & Buster's (Cal. 2018)",
    summary:
      "Overtime is paid at 1.5 times the regular rate of pay, which includes shift differentials and non-discretionary bonuses, not just the base rate.",
  },
  meal: {
    name: "Meal breaks",
    cite: "Labor Code 512 and 226.7; IWC Wage Orders 5 and 7; Donohue v. AMN Healthcare (Cal. 2021)",
    summary:
      "A 30-minute, off-duty meal must start before the end of the 5th hour of work, and a second before the end of the 10th. If it doesn't, the employer owes 1 extra hour of pay at the regular rate, once per day. A late, short or missing meal in time records is presumed to be a violation unless the employer shows otherwise.",
  },
  rest: {
    name: "Rest breaks",
    cite: "Labor Code 226.7; IWC Wage Orders 5 and 7, section 12; Brinker v. Superior Court (Cal. 2012)",
    summary:
      "10 uninterrupted minutes for every 4 hours worked or major fraction: 1 break for 3.5 to 6 hours, 2 for over 6 up to 10, 3 for over 10 up to 14. A missed break means 1 extra hour of pay at the regular rate, once per day.",
  },
  hours: {
    name: "All hours worked",
    cite: "Labor Code 1194 and 1197; See's Candy v. Superior Court (2012); Camp v. Home Depot (Cal. Supreme Court, pending)",
    summary:
      "Every minute worked must be paid. Rounding clock times is only allowed if it evens out over time, and California's Supreme Court is deciding whether it is allowed at all when exact times are recorded.",
  },
  stub: {
    name: "What a paystub must show",
    cite: "Labor Code 226(a) and 246(i)",
    summary:
      "Nine required items, including the employer's name and address, every hourly rate with the hours worked at it, and the paid sick leave balance.",
  },
} as const;

type RuleKey = keyof typeof RULES;

/* ---------- time helpers ---------- */

function toMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

type Timed = { s: number; e: number; meals: { s: number; e: number }[] };

function timeline(shift: Shift): Timed {
  const s = toMin(shift.start);
  let e = toMin(shift.end);
  if (e <= s) e += 1440;
  const meals = shift.meals
    .map((m) => {
      let ms = toMin(m.start);
      let me = toMin(m.end);
      if (ms < s) ms += 1440;
      if (me <= ms) me += 1440;
      return { s: ms, e: me };
    })
    .filter((m) => m.s >= s && m.e <= e)
    .sort((a, b) => a.s - b.s);
  return { s, e, meals };
}

export function workedMinutes(shift: Shift): number {
  const t = timeline(shift);
  return t.e - t.s - t.meals.reduce((n, m) => n + (m.e - m.s), 0);
}

/** Brinker: 0 under 3.5 hours, then one per 4 hours or major fraction (more than 2 hours). */
export function restRequired(workedMin: number): number {
  const h = workedMin / 60;
  if (h < 3.5) return 0;
  return Math.floor(h / 4) + (h % 4 > 2 ? 1 : 0);
}

function minutesText(min: number): string {
  return hm(min / 60);
}

/** Returns a plain description of the meal problem on a shift, or null if it complies. */
export function mealIssue(shift: Shift): string | null {
  const t = timeline(shift);
  const worked = workedMinutes(shift);
  if (worked <= 300) return null;
  const [first, second] = t.meals;
  if (!first) {
    if (worked <= 360 && shift.mealWaived) return null;
    return `No meal break on a ${minutesText(worked)} shift.`;
  }
  const beforeFirst = first.s - t.s;
  if (beforeFirst > 300) {
    return `Meal started at ${clock(shift.meals[0].start)}, after ${minutesText(beforeFirst)} of work. It had to start before the end of the 5th hour.`;
  }
  if (first.e - first.s < 30) return `Meal break lasted ${first.e - first.s} minutes, not the full 30.`;
  if (worked > 600) {
    if (!second) {
      if (worked <= 720 && shift.mealWaived) return null;
      return `No second meal break on a ${minutesText(worked)} shift.`;
    }
    const beforeSecond = second.s - t.s - (first.e - first.s);
    if (beforeSecond > 600) return `Second meal started after ${minutesText(beforeSecond)} of work, past the 10-hour limit.`;
    if (second.e - second.s < 30) return `Second meal lasted ${second.e - second.s} minutes, not the full 30.`;
  }
  return null;
}

/* ---------- overtime ---------- */

type DayHours = { date: string; worked: number; regular: number; overtime: number; doubletime: number };

function weekStartOf(date: string, workweekStart: number): string {
  return addDays(date, -((dayOfWeek(date) - workweekStart + 7) % 7));
}

/** Daily overtime, the 7th-day rule, then weekly overtime on regular hours over 40. Hours, not minutes. */
export function overtimeByDay(shifts: Shift[], workweekStart: number): DayHours[] {
  const byDate = new Map<string, number>();
  for (const s of shifts) byDate.set(s.date, (byDate.get(s.date) ?? 0) + workedMinutes(s) / 60);
  const dates = [...byDate.keys()].sort();
  const weeks = new Map<string, string[]>();
  for (const d of dates) {
    const w = weekStartOf(d, workweekStart);
    weeks.set(w, [...(weeks.get(w) ?? []), d]);
  }
  const out: DayHours[] = [];
  for (const [, days] of weeks) {
    const allSeven = days.filter((d) => (byDate.get(d) ?? 0) > 0).length === 7;
    let weekRegular = 0;
    days.forEach((date, i) => {
      const h = byDate.get(date) ?? 0;
      let regular: number;
      let overtime: number;
      let doubletime: number;
      if (allSeven && i === 6) {
        regular = 0;
        overtime = Math.min(h, 8);
        doubletime = Math.max(h - 8, 0);
      } else {
        regular = Math.min(h, 8);
        overtime = Math.min(Math.max(h - 8, 0), 4);
        doubletime = Math.max(h - 12, 0);
      }
      // Weekly overtime: only regular hours count toward 40.
      if (weekRegular + regular > 40) {
        const over = weekRegular + regular - 40;
        regular -= over;
        overtime += over;
      }
      weekRegular += regular;
      out.push({ date, worked: h, regular, overtime, doubletime });
    });
  }
  return out;
}

/* ---------- the check ---------- */

function finding(
  key: RuleKey,
  f: Omit<Finding, "rule" | "amount"> & { amount: number },
): Finding {
  return { ...f, amount: round2(f.amount), rule: { ...RULES[key] } };
}

function sumHours(stub: Paystub, kinds: string[]): number {
  return stub.earnings.filter((e) => kinds.includes(e.kind)).reduce((n, e) => n + (e.hours ?? 0), 0);
}

function lineRate(e: { hours: number | null; rate: number | null; amount: number }): number | null {
  if (e.rate != null) return e.rate;
  if (e.hours) return round2(e.amount / e.hours);
  return null;
}

export function checkPaycheck(input: { shifts: Shift[]; stub: Paystub; profile: Profile }): Report {
  const { stub, profile } = input;
  const shifts = [...input.shifts].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
  const findings: Finding[] = [];
  const checks: Check[] = [];
  const cityName = CITIES[profile.city].name;

  const regularLine = stub.earnings.find((e) => e.kind === "regular");
  const base = stub.baseRate ?? (regularLine ? lineRate(regularLine) : null) ?? 0;

  const days = overtimeByDay(shifts, profile.workweekStart);
  const hoursLogged = days.reduce((n, d) => n + d.worked, 0);
  const regularOwed = days.reduce((n, d) => n + d.regular, 0);
  const overtimeOwed = days.reduce((n, d) => n + d.overtime, 0);
  const doubletimeOwed = days.reduce((n, d) => n + d.doubletime, 0);

  // Regular rate: base, plus differentials spread over all hours, plus flat bonuses over non-overtime hours (Alvarado).
  const differentials = stub.earnings.filter((e) => e.kind === "differential").reduce((n, e) => n + e.amount, 0);
  const bonuses = stub.earnings.filter((e) => e.kind === "bonus").reduce((n, e) => n + e.amount, 0);
  const regularRate = round2(
    base + (hoursLogged ? differentials / hoursLogged : 0) + (regularOwed ? bonuses / regularOwed : 0),
  );

  const hoursPaid = sumHours(stub, ["regular", "overtime", "doubletime"]);
  const overtimePaid = sumHours(stub, ["overtime"]);
  const doubletimePaid = sumHours(stub, ["doubletime"]);

  // Per-shift results, for the hours table. A day's overtime is shown on its last shift.
  const lastShiftOfDay = new Map<string, string>();
  for (const s of shifts) lastShiftOfDay.set(s.date, s.id);
  const shiftResults: ShiftResult[] = shifts.map((s) => {
    const day = days.find((d) => d.date === s.date);
    const isLast = lastShiftOfDay.get(s.date) === s.id;
    const worked = workedMinutes(s);
    const required = restRequired(worked);
    return {
      shiftId: s.id,
      date: s.date,
      workedHours: worked / 60,
      regular: isLast && day ? day.regular : 0,
      overtime: isLast && day ? day.overtime : 0,
      doubletime: isLast && day ? day.doubletime : 0,
      minimumWage: minimumWage(profile.city, s.date, profile.employerType),
      mealIssue: mealIssue(s),
      restRequired: required,
      restIssue:
        s.restBreaks != null && s.restBreaks < required
          ? `Got ${s.restBreaks} of ${required} rest break${required === 1 ? "" : "s"} required for ${minutesText(worked)} of work.`
          : null,
    };
  });

  /* 1. Minimum wage, day by day, so a rate change mid-period is handled. */
  let mwShort = 0;
  const mwShifts: string[] = [];
  let highestMw = 0;
  for (const r of shiftResults) {
    highestMw = Math.max(highestMw, r.minimumWage);
    if (base < r.minimumWage - 0.005) {
      mwShort += (r.minimumWage - base) * r.workedHours;
      mwShifts.push(r.shiftId);
    }
  }
  if (mwShort > 0.005) {
    findings.push(
      finding("mw", {
        id: "mw",
        ruleId: "CA.MW.FLOOR",
        family: "minimum-wage",
        title: `Paid ${money(base)} an hour, below the ${money(highestMw)} minimum in ${cityName}`,
        detail: `Your base rate is lower than the minimum wage that applies where you work, for every hour on these shifts.`,
        amount: mwShort,
        confidence: "strong",
        shiftIds: mwShifts,
        math: `(${money(highestMw)} minimum − ${money(base)} paid) × hours worked on each shift`,
      }),
    );
  } else {
    checks.push({ label: "Minimum wage", ok: true, note: `${money(base)} an hour is at or above the ${money(highestMw)} minimum for ${cityName}.` });
  }

  /* 2. Overtime and double-time lines paid below the right multiple of the regular rate. */
  let otRateShort = 0;
  const otRateNotes: string[] = [];
  for (const e of stub.earnings) {
    if (e.kind !== "overtime" && e.kind !== "doubletime") continue;
    const multiple = e.kind === "overtime" ? 1.5 : 2;
    const due = round2(regularRate * multiple);
    const paid = lineRate(e);
    if (paid != null && e.hours && paid < due - 0.005) {
      otRateShort += (due - paid) * e.hours;
      otRateNotes.push(`${e.hours} ${e.kind === "overtime" ? "overtime" : "double-time"} hours paid at ${money(paid)} instead of ${money(due)}`);
    }
  }
  if (otRateShort > 0.005) {
    findings.push(
      finding("otRate", {
        id: "ot-rate",
        ruleId: "CA.OT.RATE",
        family: "overtime",
        title: otRateNotes.length === 1 ? capitalise(otRateNotes[0]) : "Overtime paid below the overtime rate",
        detail: `Your paystub lists the overtime, but at the wrong rate. Overtime must be ${money(round2(regularRate * 1.5))} an hour: 1.5 times your ${money(regularRate)} regular rate.`,
        amount: otRateShort,
        confidence: "strong",
        shiftIds: shiftResults.filter((r) => r.overtime + r.doubletime > 0).map((r) => r.shiftId),
        math: otRateNotes.join("; ") + ". Difference × hours.",
      }),
    );
  }

  /* 3. Overtime hours in the worker's log that the paystub doesn't pay as overtime. */
  const otMissing = Math.max(0, overtimeOwed - overtimePaid);
  const dtMissing = Math.max(0, doubletimeOwed - doubletimePaid);
  if (otMissing > 0.02 || dtMissing > 0.02) {
    const amount = otMissing * 0.5 * regularRate + dtMissing * regularRate;
    findings.push(
      finding("ot", {
        id: "ot-hours",
        ruleId: "CA.OT.DAILY",
        family: "overtime",
        title: `${durationWords(otMissing + dtMissing)} of overtime paid at straight time, or not at all`,
        detail: `Your log shows ${hm(overtimeOwed)} of overtime${doubletimeOwed ? ` and ${hm(doubletimeOwed)} of double time` : ""}, counting hours over 8 in a day as well as over 40 in a week. The paystub pays ${hm(overtimePaid)} as overtime.`,
        amount,
        confidence: "strong",
        shiftIds: shiftResults.filter((r) => r.overtime + r.doubletime > 0).map((r) => r.shiftId),
        math: `${otMissing.toFixed(2)} h × 0.5 × ${money(regularRate)}${dtMissing ? ` + ${dtMissing.toFixed(2)} h × 1.0 × ${money(regularRate)}` : ""} (the overtime premium on top of straight-time pay)`,
      }),
    );
  } else if (overtimeOwed + doubletimeOwed > 0 && otRateShort <= 0.005) {
    checks.push({ label: "Overtime hours and rate", ok: true, note: `${hm(overtimeOwed + doubletimeOwed)} of overtime in your log, paid at the right rate.` });
  } else if (overtimeOwed + doubletimeOwed === 0) {
    checks.push({ label: "Overtime", ok: true, note: "No day over 8 hours and no week over 40 in your log." });
  }

  /* 4. Hours in the worker's log that the paystub doesn't pay at all. */
  const gap = hoursLogged - hoursPaid;
  if (gap * 60 >= 3) {
    const perShift = (gap * 60) / Math.max(1, shifts.length);
    const looksLikeRounding = perShift <= 7.5;
    findings.push(
      finding("hours", {
        id: "hours-gap",
        ruleId: looksLikeRounding ? "CA.ROUND.SHIFT" : "CA.HOURS.UNPAID",
        family: "hours",
        title: looksLikeRounding
          ? `${durationWords(gap)} worked but not paid, a pattern that looks like clock-in rounding`
          : `${durationWords(gap)} worked but not paid`,
        detail: looksLikeRounding
          ? `Your log has ${hm(hoursLogged)}; the paystub pays ${hm(hoursPaid)}. That's about ${Math.round(perShift)} minutes a shift, the size of gap that rounding clock-ins to the quarter hour creates. If rounding always goes the employer's way, the lost minutes are likely owed. The law on rounding is being decided now.`
          : `Your log has ${hm(hoursLogged)}; the paystub pays ${hm(hoursPaid)}. Time before clocking in, after clocking out, or during security checks is work time if you're under the employer's control.`,
        amount: gap * base,
        confidence: looksLikeRounding ? "pending-law" : "strong",
        shiftIds: shifts.map((s) => s.id),
        math: `${(gap * 60).toFixed(0)} minutes × ${money(base)} an hour`,
      }),
    );
  } else {
    checks.push({
      label: "All hours paid",
      ok: true,
      note: gap < 0 ? "The paystub pays at least as many hours as your log." : `Your log and the paystub match: ${hm(hoursPaid)}.`,
    });
  }

  /* 5. Meal breaks: one premium per day at the regular rate, minus premiums already paid. */
  const mealDays = [...new Set(shiftResults.filter((r) => r.mealIssue).map((r) => r.date))];
  const mealPaidHours = sumHours(stub, ["meal_premium"]);
  const mealOwedDays = Math.max(0, mealDays.length - Math.round(mealPaidHours));
  if (mealOwedDays > 0) {
    findings.push(
      finding("meal", {
        id: "meal",
        ruleId: "CA.MEAL.PREMIUM",
        family: "meal",
        title: `${mealDays.length} meal break${mealDays.length === 1 ? "" : "s"} late, short or missed`,
        detail: `California owes 1 extra hour of pay for each day a meal break was late, short or missed.${mealPaidHours ? ` Your paystub already pays ${mealPaidHours} hour${mealPaidHours === 1 ? "" : "s"} of meal premium.` : " Your paystub doesn't pay any."}`,
        amount: mealOwedDays * regularRate,
        confidence: "presumed",
        shiftIds: shiftResults.filter((r) => r.mealIssue).map((r) => r.shiftId),
        math: `${mealOwedDays} day${mealOwedDays === 1 ? "" : "s"} × 1 hour × ${money(regularRate)} regular rate`,
      }),
    );
  } else {
    checks.push({ label: "Meal breaks", ok: true, note: "Every meal in your log started on time and lasted 30 minutes." });
  }

  /* 6. Rest breaks, from the worker's own answers. */
  const restDays = [...new Set(shiftResults.filter((r) => r.restIssue).map((r) => r.date))];
  const restPaidHours = sumHours(stub, ["rest_premium"]);
  const restOwedDays = Math.max(0, restDays.length - Math.round(restPaidHours));
  const unansweredRest = shifts.filter((s) => s.restBreaks == null && restRequired(workedMinutes(s)) > 0).map((s) => s.id);
  if (restOwedDays > 0) {
    findings.push(
      finding("rest", {
        id: "rest",
        ruleId: "CA.REST.PREMIUM",
        family: "rest",
        title: `${restDays.length} day${restDays.length === 1 ? "" : "s"} with missed rest breaks`,
        detail: `Rest breaks rarely show on a timecard, so this comes from what you told us after each shift. That record counts: write it down the same day.`,
        amount: restOwedDays * regularRate,
        confidence: "your-account",
        shiftIds: shiftResults.filter((r) => r.restIssue).map((r) => r.shiftId),
        math: `${restOwedDays} day${restOwedDays === 1 ? "" : "s"} × 1 hour × ${money(regularRate)} regular rate`,
      }),
    );
  } else if (!unansweredRest.length) {
    checks.push({ label: "Rest breaks", ok: true, note: "You reported every rest break you were owed." });
  }

  /* 7. Paystub contents. No wage amount, but worth knowing. */
  const missing: string[] = [];
  if (!stub.employerAddress) missing.push("the employer's address");
  if (!stub.employeeId) missing.push("an employee ID or the last 4 digits of your SSN");
  if (stub.sickBalanceHours == null) missing.push("your paid sick leave balance");
  if (stub.earnings.some((e) => ["regular", "overtime", "doubletime"].includes(e.kind) && (e.hours == null || e.rate == null)))
    missing.push("the hours and rate for every hourly line");
  if (missing.length) {
    findings.push(
      finding("stub", {
        id: "stub",
        ruleId: "CA.STUB.FIELDS",
        family: "paystub",
        title: `Paystub is missing ${missing.length === 1 ? missing[0] : `${missing.length} required items`}`,
        detail: `California paystubs must show ${missing.join(", ")}. No wages are missing because of this, but if an employer knowingly leaves items out, a penalty of $50 for the first pay period and $100 for each one after, up to $4,000, can apply.`,
        amount: 0,
        confidence: "info",
        shiftIds: [],
        math: "No wage amount. Penalties are counted separately and aren't in the total.",
      }),
    );
  } else {
    checks.push({ label: "Paystub contents", ok: true, note: "All the items California requires are on the paystub." });
  }

  const order: Record<Confidence, number> = { strong: 0, presumed: 1, "your-account": 2, "pending-law": 3, info: 4 };
  findings.sort((a, b) => order[a.confidence] - order[b.confidence] || b.amount - a.amount);

  return {
    periodStart: stub.periodStart,
    periodEnd: stub.periodEnd,
    payDate: stub.payDate,
    city: profile.city,
    hoursLogged,
    hoursPaid,
    regularRate,
    overtimeOwed,
    doubletimeOwed,
    findings,
    total: round2(findings.reduce((n, f) => n + f.amount, 0)),
    shifts: shiftResults,
    checks,
    unansweredRest,
  };
}

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  strong: "Clear from your paystub and log",
  presumed: "Presumed under California law",
  "your-account": "Based on your answers",
  "pending-law": "Depends on a pending court case",
  info: "No wage amount",
};

/* ---------- quick check: the paystub alone, before any hours are added ---------- */

export type QuickItem = { label: string; ok: boolean; note: string; amount: number };

/**
 * What can be checked from the paystub by itself: the base rate against the minimum wage, and overtime
 * lines against 1.5 or 2 times the base rate. The full check adds the worker's own hours and breaks.
 */
export function quickCheck(stub: Paystub, profile: Profile): { items: QuickItem[]; total: number } {
  const items: QuickItem[] = [];
  const regularLine = stub.earnings.find((e) => e.kind === "regular");
  const base = stub.baseRate ?? (regularLine ? lineRate(regularLine) : null) ?? 0;
  const mw = minimumWage(profile.city, stub.periodEnd, profile.employerType);
  const paidHours = sumHours(stub, ["regular", "overtime", "doubletime"]);

  if (base < mw - 0.005) {
    items.push({
      label: `Paid ${money(base)} an hour, below the ${money(mw)} minimum in ${CITIES[profile.city].name}`,
      ok: false,
      note: "Every hour must be paid at least the local minimum wage.",
      amount: round2((mw - base) * paidHours),
    });
  } else {
    items.push({ label: `Base rate ${money(base)} is at or above the ${money(mw)} minimum`, ok: true, note: CITIES[profile.city].name, amount: 0 });
  }

  let otIssue = false;
  for (const e of stub.earnings) {
    if (e.kind !== "overtime" && e.kind !== "doubletime") continue;
    const multiple = e.kind === "overtime" ? 1.5 : 2;
    const due = round2(base * multiple);
    const paid = lineRate(e);
    if (paid != null && e.hours && paid < due - 0.005) {
      otIssue = true;
      items.push({
        label: `${e.hours} ${e.kind === "overtime" ? "overtime" : "double-time"} hours paid at ${money(paid)} instead of ${money(due)}`,
        ok: false,
        note: `${multiple} × your ${money(base)} rate.`,
        amount: round2((due - paid) * e.hours),
      });
    }
  }
  if (!otIssue) {
    const ot = sumHours(stub, ["overtime", "doubletime"]);
    items.push({ label: ot ? "Overtime lines paid at the right rate" : "No overtime on this paystub", ok: true, note: ot ? `${ot} hours` : "Your hours will show if any was owed.", amount: 0 });
  }

  return { items, total: round2(items.reduce((n, i) => n + i.amount, 0)) };
}
