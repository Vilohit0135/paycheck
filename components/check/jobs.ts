import { SAMPLE_JOBS, type SampleJob } from "@/lib/sample";
import type { CityId, EmployerType, Paystub, Profile, Shift } from "@/lib/types";
import { employerTypeHint, type Workplace } from "@/lib/workplace";
import type { Position } from "./PositionStep";
import type { ReadMeta } from "./shared";
import type { StubMeta } from "./VerifyStep";

/** One job: a workplace, the position held there, and that job's paycheck and hours. */
export type Job = {
  id: string;
  workplace: Workplace;
  city: CityId;
  employerType: EmployerType;
  workweekStart: number;
  position: Position;
  payroll: string | null;
  stub: Paystub | null;
  stubMeta: StubMeta | null;
  shifts: Shift[];
  hoursMeta: ReadMeta | null;
};

export function newJob(workplace: Workplace, city: CityId): Job {
  return {
    id: `job-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    workplace,
    city,
    employerType: employerTypeHint(workplace),
    workweekStart: 0,
    position: { title: "", rate: null, startDate: "" },
    payroll: null,
    stub: null,
    stubMeta: null,
    shifts: [],
    hoursMeta: null,
  };
}

/** The demo data for a job: the first job uses Maria's restaurant, any later job her market job. */
export function sampleFor(jobs: Job[], id: string): SampleJob {
  const i = Math.max(0, jobs.findIndex((j) => j.id === id));
  return SAMPLE_JOBS[Math.min(i, SAMPLE_JOBS.length - 1)];
}

export function profileFor(job: Job, name: string): Profile {
  return { name, city: job.city, employerType: job.employerType, workweekStart: job.workweekStart };
}

export const hasPosition = (j: Job) => Boolean(j.position.title && j.position.rate && j.position.rate > 0);

/** The setup steps for one workplace, after it's been placed on the map. */
export type JobStep = "position" | "pay" | "hours" | "report";
export const JOB_STEPS: { id: JobStep; label: string }[] = [
  { id: "position", label: "Position" },
  { id: "pay", label: "Pay" },
  { id: "hours", label: "Hours" },
  { id: "report", label: "Paycheck check" },
];

export const isComplete = (j: Job) => hasPosition(j) && Boolean(j.stub) && j.shifts.length > 0;

/** Where to pick up setup for a job: the first step not done yet, or its paycheck check when everything is in. */
export function resumeStep(j: Job): JobStep {
  if (!hasPosition(j)) return "position";
  if (!j.stub) return "pay";
  if (!j.shifts.length) return "hours";
  return "report";
}

export function stepReachable(j: Job, step: JobStep): boolean {
  if (step === "position") return true;
  if (step === "pay") return hasPosition(j);
  if (step === "hours") return hasPosition(j) && Boolean(j.stub);
  return isComplete(j);
}

/** Jobs are kept in this browser only, so a worker can leave and pick up setup later. */
const STORE = "paycheck-guard:poc:v1";

export function loadSaved(): { jobs: Job[]; name: string } {
  try {
    const raw = window.localStorage.getItem(STORE);
    if (!raw) return { jobs: [], name: "" };
    const data = JSON.parse(raw) as { jobs?: Job[]; name?: string };
    return { jobs: Array.isArray(data.jobs) ? data.jobs : [], name: typeof data.name === "string" ? data.name : "" };
  } catch {
    return { jobs: [], name: "" };
  }
}

export function save(jobs: Job[], name: string) {
  try {
    window.localStorage.setItem(STORE, JSON.stringify({ jobs, name }));
  } catch {
    // Storage full or blocked: the session still works, it just won't be remembered.
  }
}

export function clearSaved() {
  try {
    window.localStorage.removeItem(STORE);
  } catch {}
}
