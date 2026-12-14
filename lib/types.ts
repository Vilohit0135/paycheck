export type AiSource = "claude" | "demo";
export type Language = "en" | "es";

export type CityId =
  | "state"
  | "la-city"
  | "la-county"
  | "santa-monica"
  | "west-hollywood"
  | "pasadena"
  | "san-diego"
  | "sf"
  | "oakland"
  | "berkeley"
  | "emeryville"
  | "san-jose"
  | "mountain-view"
  | "sunnyvale"
  | "palo-alto";

export type EmployerType = "restaurant" | "retail" | "fast-food";

/** One shift from the worker's own log. Times are "HH:MM", 24-hour, local. */
export type Shift = {
  id: string;
  date: string;
  start: string;
  end: string;
  meals: { start: string; end: string }[];
  /** Uninterrupted 10-minute rest breaks the worker says they got. null = not answered yet. */
  restBreaks: number | null;
  /** The worker agreed to skip the meal on a shift of 6 hours or less. */
  mealWaived?: boolean;
  source: "auto" | "tap" | "edit" | "screenshot";
  note?: string;
};

export type EarningKind =
  | "regular"
  | "overtime"
  | "doubletime"
  | "meal_premium"
  | "rest_premium"
  | "bonus"
  | "differential"
  | "tips"
  | "sick"
  | "other";

export type EarningLine = {
  label: string;
  kind: EarningKind;
  hours: number | null;
  rate: number | null;
  amount: number;
};

export type Paystub = {
  employer: string;
  employerAddress: string | null;
  employee: string;
  employeeId: string | null;
  periodStart: string;
  periodEnd: string;
  payDate: string;
  baseRate: number | null;
  earnings: EarningLine[];
  gross: number;
  deductions: { label: string; amount: number }[];
  net: number;
  sickBalanceHours: number | null;
};

export type Profile = {
  name: string;
  city: CityId;
  employerType: EmployerType;
  /** 0 = Sunday ... 6 = Saturday. The day the employer's workweek starts. */
  workweekStart: number;
};

export type Confidence = "strong" | "presumed" | "your-account" | "pending-law" | "info";

export type Family = "minimum-wage" | "overtime" | "meal" | "rest" | "hours" | "paystub";

export type Finding = {
  id: string;
  ruleId: string;
  family: Family;
  title: string;
  detail: string;
  /** Dollars possibly missing. 0 for findings that carry no wage amount. */
  amount: number;
  confidence: Confidence;
  shiftIds: string[];
  math: string;
  rule: { name: string; cite: string; summary: string };
};

export type ShiftResult = {
  shiftId: string;
  date: string;
  workedHours: number;
  regular: number;
  overtime: number;
  doubletime: number;
  minimumWage: number;
  mealIssue: string | null;
  restRequired: number;
  restIssue: string | null;
};

export type Check = { label: string; ok: boolean; note: string };

export type Report = {
  periodStart: string;
  periodEnd: string;
  payDate: string;
  city: CityId;
  hoursLogged: number;
  hoursPaid: number;
  regularRate: number;
  overtimeOwed: number;
  doubletimeOwed: number;
  findings: Finding[];
  total: number;
  shifts: ShiftResult[];
  checks: Check[];
  unansweredRest: string[];
};
