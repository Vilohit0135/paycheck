// Made-up example data. Maria is a fictional prep cook at a fictional Los Angeles restaurant.
import type { Paystub, Profile, Shift } from "./types";
import type { Workplace } from "./workplace";

export const SAMPLE_PROFILE: Profile = {
  name: "Maria Lopez",
  city: "la-city",
  employerType: "restaurant",
  workweekStart: 1,
};

export const SAMPLE_JOB = {
  employer: "Larkspur Kitchen Co.",
  role: "Prep cook",
  location: "Melrose location, Los Angeles",
  rate: 18.5,
};

export const SAMPLE_SHIFTS: Shift[] = [
  { id: "s1", date: "2026-11-23", start: "10:55", end: "19:00", meals: [{ start: "16:15", end: "16:45" }], restBreaks: 2, source: "auto" },
  { id: "s2", date: "2026-11-24", start: "10:57", end: "19:20", meals: [{ start: "15:30", end: "16:00" }], restBreaks: 2, source: "auto" },
  {
    id: "s3",
    date: "2026-11-25",
    start: "10:00",
    end: "20:00",
    meals: [{ start: "14:30", end: "15:00" }],
    restBreaks: 2,
    source: "tap",
    note: "Pre-Thanksgiving prep. Asked to stay late.",
  },
  { id: "s4", date: "2026-11-27", start: "10:00", end: "19:30", meals: [{ start: "14:00", end: "14:30" }], restBreaks: 2, source: "auto" },
  { id: "s5", date: "2026-11-28", start: "10:57", end: "18:30", meals: [{ start: "14:00", end: "14:30" }], restBreaks: 2, source: "auto" },
  { id: "s6", date: "2026-11-30", start: "10:57", end: "18:30", meals: [{ start: "16:20", end: "16:50" }], restBreaks: 2, source: "auto" },
  { id: "s7", date: "2026-12-02", start: "10:58", end: "19:00", meals: [{ start: "15:00", end: "15:30" }], restBreaks: 2, source: "auto" },
  {
    id: "s8",
    date: "2026-12-03",
    start: "10:57",
    end: "19:15",
    meals: [{ start: "16:05", end: "16:35" }],
    restBreaks: 1,
    source: "edit",
    note: "Lunch rush ran long. Original auto-log kept: arrived 10:57.",
  },
  { id: "s9", date: "2026-12-04", start: "16:00", end: "21:45", meals: [], restBreaks: 1, mealWaived: true, source: "tap" },
  { id: "s10", date: "2026-12-05", start: "10:58", end: "18:00", meals: [{ start: "14:30", end: "15:00" }], restBreaks: null, source: "auto" },
];

export const SAMPLE_STUB: Paystub = {
  employer: "Larkspur Kitchen Co.",
  employerAddress: null,
  employee: "Maria Lopez",
  employeeId: "XXX-XX-4821",
  periodStart: "2026-11-23",
  periodEnd: "2026-12-06",
  payDate: "2026-12-11",
  baseRate: 18.5,
  earnings: [
    { label: "Regular", kind: "regular", hours: 72.83, rate: 18.5, amount: 1347.36 },
    { label: "Overtime", kind: "overtime", hours: 2.5, rate: 18.5, amount: 46.25 },
  ],
  gross: 1393.61,
  deductions: [
    { label: "Federal income tax", amount: 98.4 },
    { label: "Social Security", amount: 86.4 },
    { label: "Medicare", amount: 20.21 },
    { label: "CA SDI", amount: 18.12 },
    { label: "CA state income tax", amount: 22.15 },
  ],
  net: 1148.33,
  sickBalanceHours: 18.5,
};

/** The same paystub as plain text, the way it reads when copied from a payroll portal. Claude reads this in the POC. */
export const SAMPLE_STUB_TEXT = `LARKSPUR KITCHEN CO.                         EARNINGS STATEMENT
Employee: Maria Lopez        Employee ID: XXX-XX-4821
Pay period: 11/23/2026 - 12/06/2026          Pay date: 12/11/2026
Rate: $18.50/hr

EARNINGS            HOURS      RATE        CURRENT
Regular             72.83      18.50       1,347.36
Overtime             2.50      18.50          46.25
                                  GROSS    1,393.61

DEDUCTIONS                                 CURRENT
Federal Income Tax                            98.40
Social Security                               86.40
Medicare                                      20.21
CA SDI                                        18.12
CA State Income Tax                           22.15
                          TOTAL DEDUCTIONS   245.28

                                    NET PAY  1,148.33
Paid sick leave available: 18.50 hrs`;

/** A worker's timecard as text, as copied from a scheduling app. Claude reads this in the POC. */
export const SAMPLE_TIMECARD_TEXT = `My hours, Larkspur Kitchen (Melrose)
Mon 11/23  in 10:55a  lunch 4:15p-4:45p  out 7:00p   breaks: 2
Tue 11/24  in 10:57a  lunch 3:30p-4:00p  out 7:20p   breaks: 2
Wed 11/25  in 10:00a  lunch 2:30p-3:00p  out 8:00p   breaks: 2
Fri 11/27  in 10:00a  lunch 2:00p-2:30p  out 7:30p   breaks: 2
Sat 11/28  in 10:57a  lunch 2:00p-2:30p  out 6:30p   breaks: 2
Mon 11/30  in 10:57a  lunch 4:20p-4:50p  out 6:30p   breaks: 2
Wed 12/2   in 10:58a  lunch 3:00p-3:30p  out 7:00p   breaks: 2
Thu 12/3   in 10:57a  lunch 4:05p-4:35p  out 7:15p   breaks: 1
Fri 12/4   in 4:00p   no lunch (waived)  out 9:45p   breaks: 1
Sat 12/5   in 10:58a  lunch 2:30p-3:00p  out 6:00p   breaks: ?`;

/** Earlier paydays this year, already checked. Amounts are what each check found. */
export type PastCheck = {
  payDate: string;
  amount: number;
  status: "recovered" | "note-sent" | "open" | "all-correct";
  top: string;
};

export const SAMPLE_HISTORY: PastCheck[] = [
  { payDate: "2026-07-10", amount: 37.0, status: "recovered", top: "2 late meal breaks" },
  { payDate: "2026-07-24", amount: 55.5, status: "recovered", top: "3 late meal breaks" },
  { payDate: "2026-08-07", amount: 0, status: "all-correct", top: "All correct" },
  { payDate: "2026-08-21", amount: 74.13, status: "recovered", top: "Overtime at the regular rate" },
  { payDate: "2026-09-04", amount: 18.5, status: "open", top: "1 missed rest break" },
  { payDate: "2026-09-18", amount: 92.75, status: "note-sent", top: "Overtime at the regular rate" },
  { payDate: "2026-10-02", amount: 55.5, status: "note-sent", top: "3 late meal breaks" },
  { payDate: "2026-10-16", amount: 0, status: "all-correct", top: "All correct" },
  { payDate: "2026-10-30", amount: 61.04, status: "open", top: "Late meals and rounding" },
  { payDate: "2026-11-13", amount: 79.63, status: "open", top: "Late meals and overtime rate" },
  { payDate: "2026-11-27", amount: 41.0, status: "open", top: "2 late meals, rounding" },
];

/** What a worker center sees: anonymous, opt-in totals across its members at one employer. */
export const SAMPLE_GROUP = {
  org: "Eastside Workers Center",
  employer: "Larkspur Kitchen Co.",
  locations: 3,
  members: 14,
  since: "July 2026",
  totalGap: 9842,
  patterns: [
    { label: "Late or missed meal breaks", members: 11, detail: "Most start after the 5th hour on lunch-rush shifts" },
    { label: "Clock-in rounding gaps", members: 13, detail: "About 19 minutes a pay period, always in the employer's favor" },
    { label: "Overtime paid at the regular rate", members: 6, detail: "All 6 work at the Melrose location" },
    { label: "Missed rest breaks reported", members: 8, detail: "Concentrated on Friday and Saturday shifts" },
  ],
  aiSummary:
    "Across 14 members at Larkspur Kitchen Co., three patterns repeat. Meal breaks start after the 5th hour on lunch-rush shifts at all three locations. Clock-in times are rounded in the employer's favor for almost everyone, about 19 minutes a pay period. And daily overtime at the Melrose location is paid at the regular rate, which points to a payroll setting rather than one manager's mistake. Together these suggest a company-wide practice. A group conversation with an employment lawyer is worth considering, and the overtime issue may be fixed fastest with one note to payroll.",
};

/* ---------- The new setup flow: workplace, position, payroll connection ---------- */

/** Maria's (fictional) workplace, placed on Melrose Avenue in Los Angeles. */
export const SAMPLE_WORKPLACE: Workplace = {
  name: "Larkspur Kitchen Co. (Melrose)",
  address: "Melrose Ave, Los Angeles, California 90046",
  lng: -118.3612,
  lat: 34.0837,
  place: "Los Angeles",
  region: "CA",
  county: "Los Angeles County",
  categories: ["restaurant"],
  brand: null,
};

export const SAMPLE_POSITION = { title: "Prep cook", rate: 18.5, startDate: "2025-03-10" };

/** Payroll systems shown in the demo "connect your payroll" picker. */
export const PAYROLL_PROVIDERS = ["ADP", "Paychex", "Workday", "Gusto", "UKG (Kronos)", "Dayforce", "Square Payroll", "Toast Payroll"];

function roundTo15(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const total = Math.round((h * 60 + m) / 15) * 15;
  return `${String(Math.floor(total / 60) % 24).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/**
 * What a payroll connection would return for the same pay period: the employer's own timeclock,
 * which rounds clock-ins to the nearest quarter hour. Its total matches the hours on the paystub.
 * Shaped like a payroll API's shift records.
 */
export const SAMPLE_TIMECLOCK = SAMPLE_SHIFTS.map((s) => ({
  id: s.id,
  date: s.date,
  start: roundTo15(s.start),
  end: s.end,
}));

/* ---------- Maria's second job (also fictional): weekend cashier in Santa Monica ---------- */

export const SAMPLE_WORKPLACE_2: Workplace = {
  name: "Brightside Market (Wilshire)",
  address: "Wilshire Blvd, Santa Monica, California 90403",
  lng: -118.4867,
  lat: 34.0312,
  place: "Santa Monica",
  region: "CA",
  county: "Los Angeles County",
  categories: ["grocery", "food and drink"],
  brand: null,
};

export const SAMPLE_POSITION_2 = { title: "Cashier", rate: 18.0, startDate: "2026-02-01" };

export const SAMPLE_SHIFTS_2: Shift[] = [
  { id: "b1", date: "2026-11-29", start: "09:00", end: "15:00", meals: [], restBreaks: 1, mealWaived: true, source: "tap" },
  { id: "b2", date: "2026-12-01", start: "08:00", end: "14:30", meals: [{ start: "12:00", end: "12:30" }], restBreaks: 1, source: "tap" },
  { id: "b3", date: "2026-12-06", start: "09:00", end: "15:00", meals: [], restBreaks: 1, mealWaived: true, source: "tap" },
];

export const SAMPLE_STUB_2: Paystub = {
  employer: "Brightside Market",
  employerAddress: "Wilshire Blvd, Santa Monica, CA 90403",
  employee: "Maria Lopez",
  employeeId: "BM-20817",
  periodStart: "2026-11-23",
  periodEnd: "2026-12-06",
  payDate: "2026-12-11",
  baseRate: 18.0,
  earnings: [{ label: "Regular", kind: "regular", hours: 18.0, rate: 18.0, amount: 324.0 }],
  gross: 324.0,
  deductions: [
    { label: "Federal Income Tax", amount: 12.1 },
    { label: "Social Security", amount: 20.09 },
    { label: "Medicare", amount: 4.7 },
    { label: "CA SDI", amount: 4.21 },
    { label: "CA State Income Tax", amount: 3.05 },
  ],
  net: 279.85,
  sickBalanceHours: 6.0,
};

export const SAMPLE_STUB_TEXT_2 = `BRIGHTSIDE MARKET                       PAY STATEMENT
Wilshire Blvd, Santa Monica, CA 90403
Employee: Maria Lopez        ID: BM-20817
Period: 11/23/2026 - 12/06/2026          Paid: 12/11/2026

EARNINGS            HOURS      RATE        CURRENT
Regular             18.00      18.00         324.00
                                  GROSS      324.00

DEDUCTIONS                                 CURRENT
Federal Income Tax                            12.10
Social Security                               20.09
Medicare                                       4.70
CA SDI                                         4.21
CA State Income Tax                            3.05
                          TOTAL DEDUCTIONS    44.15

                                    NET PAY    279.85
Sick leave balance: 6.00 hrs`;

export const SAMPLE_TIMECARD_TEXT_2 = `My hours, Brightside Market (Wilshire)
Sun 11/29  in 9:00a   no lunch (waived)  out 3:00p   breaks: 1
Tue 12/1   in 8:00a   lunch 12:00-12:30  out 2:30p   breaks: 1
Sun 12/6   in 9:00a   no lunch (waived)  out 3:00p   breaks: 1`;

/** Everything one sample job needs, so each job in the flow can be demoed on its own. */
export type SampleJob = {
  workplace: Workplace;
  position: { title: string; rate: number; startDate: string };
  employerType: Profile["employerType"];
  workweekStart: number;
  payroll: string;
  stub: Paystub;
  stubText: string;
  timecardText: string;
  timeclock: { id: string; date: string; start: string; end: string }[];
  shifts: Shift[];
};

export const SAMPLE_JOBS: SampleJob[] = [
  {
    workplace: SAMPLE_WORKPLACE,
    position: SAMPLE_POSITION,
    employerType: "restaurant",
    workweekStart: 1,
    payroll: "ADP",
    stub: SAMPLE_STUB,
    stubText: SAMPLE_STUB_TEXT,
    timecardText: SAMPLE_TIMECARD_TEXT,
    timeclock: SAMPLE_TIMECLOCK,
    shifts: SAMPLE_SHIFTS,
  },
  {
    workplace: SAMPLE_WORKPLACE_2,
    position: SAMPLE_POSITION_2,
    employerType: "retail",
    workweekStart: 0,
    payroll: "Square Payroll",
    stub: SAMPLE_STUB_2,
    stubText: SAMPLE_STUB_TEXT_2,
    timecardText: SAMPLE_TIMECARD_TEXT_2,
    timeclock: SAMPLE_SHIFTS_2.map((s) => ({ id: s.id, date: s.date, start: s.start, end: s.end })),
    shifts: SAMPLE_SHIFTS_2,
  },
];
