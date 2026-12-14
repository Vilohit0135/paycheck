"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { AllJobsHours } from "@/components/check/AllJobs";
import { GoingForward } from "@/components/check/GoingForward";
import { HoursStep } from "@/components/check/HoursStep";
import {
  clearSaved,
  hasPosition,
  isComplete,
  JOB_STEPS,
  loadSaved,
  newJob,
  profileFor,
  resumeStep,
  sampleFor,
  save,
  stepReachable,
  type Job,
  type JobStep,
} from "@/components/check/jobs";
import { LocationRulesNote } from "@/components/check/LocationRules";
import { PositionStep } from "@/components/check/PositionStep";
import { VerifyStep } from "@/components/check/VerifyStep";
import { WorkplacesHome } from "@/components/check/WorkplacesHome";
import { WorkplaceStep } from "@/components/check/WorkplaceStep";
import { AskBox, ExplainPanel, NoteComposer } from "@/components/report/AiPanels";
import { FindingsList, ReportSummary } from "@/components/report/Report";
import { AiStatus, Btn } from "@/components/ui";
import { CITIES } from "@/lib/rates";
import { checkPaycheck } from "@/lib/rules";
import { SAMPLE_PROFILE } from "@/lib/sample";

type View = { kind: "home" } | { kind: "add" } | { kind: "job"; id: string; step: JobStep };

const noop = () => () => {};

/** Saved workplaces live in this browser, so the flow renders only once it's running there. */
export function CheckFlow() {
  const ready = useSyncExternalStore(noop, () => true, () => false);
  return ready ? (
    <Flow />
  ) : (
    <div className="mx-auto w-full max-w-6xl px-5 pt-10 pb-16">
      <div className="h-10 w-72 animate-pulse rounded-lg bg-line-soft" />
      <div className="mt-8 h-72 animate-pulse rounded-2xl bg-line-soft" />
    </div>
  );
}

function Flow() {
  const [initial] = useState(loadSaved);
  const [jobs, setJobs] = useState<Job[]>(initial.jobs);
  const [name, setName] = useState(initial.name);
  const [view, setView] = useState<View>({ kind: "home" });

  useEffect(() => save(jobs, name), [jobs, name]);

  const update = (id: string, patch: Partial<Job>) => setJobs((js) => js.map((j) => (j.id === id ? { ...j, ...patch } : j)));
  const go = (v: View) => {
    setView(v);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const open = (id: string) => {
    const j = jobs.find((x) => x.id === id);
    if (j) go({ kind: "job", id, step: resumeStep(j) });
  };

  const reports = useMemo(
    () => jobs.filter(isComplete).map((j) => ({ job: j, report: checkPaycheck({ shifts: j.shifts, stub: j.stub!, profile: profileFor(j, name) }) })),
    [jobs, name],
  );

  const job = view.kind === "job" ? jobs.find((j) => j.id === view.id) ?? null : null;
  const jobNumber = job ? jobs.indexOf(job) + 1 : 0;

  if (view.kind === "home") {
    return (
      <WorkplacesHome
        jobs={jobs}
        reports={reports}
        onAdd={() => go({ kind: "add" })}
        onOpen={open}
        onRemove={(id) => setJobs((js) => js.filter((j) => j.id !== id))}
        onReset={() => {
          clearSaved();
          setJobs([]);
          setName("");
        }}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-10 pb-16">
      {(
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={() => go({ kind: "home" })} className="text-sm font-semibold underline-offset-4 hover:underline">
            ← All workplaces
          </button>
          <AiStatus />
        </div>
      )}

      {view.kind === "add" && (
        <div className="mt-4">
          <h1 className="text-[2rem] sm:text-[2.4rem]">{jobs.length ? "Add another workplace" : "Add your workplace"}</h1>
          <Stepper current="workplace" job={null} onStep={() => {}} />
          <div className="mt-8">
            <WorkplaceStep
              jobs={jobs}
              onCancel={() => go({ kind: "home" })}
              onAdd={(w, city) => {
                const j = newJob(w, city);
                setJobs((js) => [...js, j]);
                go({ kind: "job", id: j.id, step: "position" });
              }}
            />
          </div>
        </div>
      )}

      {view.kind === "job" && job && (
        <div className="mt-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="grid size-8 place-items-center self-center rounded-full bg-ink font-mono text-sm font-semibold text-mark">{jobNumber}</span>
            <h1 className="text-[2rem] sm:text-[2.4rem]">{job.workplace.name}</h1>
            <span className="text-sm text-ink-soft">
              {job.city === "state" ? "California statewide" : CITIES[job.city].name} rules
            </span>
          </div>
          <Stepper current={view.step} job={job} onStep={(step) => setView({ kind: "job", id: job.id, step })} />

          <div className="mt-8">
            {view.step === "position" && (
              <PositionStep
                key={job.id}
                workplace={job.workplace}
                position={job.position}
                profile={profileFor(job, name)}
                nextLabel="Next: check my pay"
                onPosition={(position) => update(job.id, { position })}
                onProfile={(p) => {
                  setName(p.name);
                  update(job.id, { city: p.city, employerType: p.employerType, workweekStart: p.workweekStart });
                }}
                onSample={() => {
                  const s = sampleFor(jobs, job.id);
                  update(job.id, { position: s.position, employerType: s.employerType, workweekStart: s.workweekStart });
                  if (!name) setName(SAMPLE_PROFILE.name);
                }}
                onNext={() => go({ kind: "job", id: job.id, step: "pay" })}
              />
            )}

            {view.step === "pay" && (
              <VerifyStep
                key={job.id}
                workplace={job.workplace}
                position={job.position}
                profile={profileFor(job, name)}
                stub={job.stub}
                meta={job.stubMeta}
                payroll={job.payroll}
                sample={sampleFor(jobs, job.id)}
                nextLabel="Looks right. Next: my hours"
                onStub={(stub, stubMeta) => {
                  update(job.id, { stub, stubMeta });
                  if (!name && stub.employee) setName(stub.employee);
                }}
                onConnected={(payroll) => update(job.id, { payroll })}
                onNext={() => go({ kind: "job", id: job.id, step: "hours" })}
              />
            )}

            {view.step === "hours" && job.stub && (
              <div className="space-y-6">
                <HoursStep
                  key={job.id}
                  shifts={job.shifts}
                  meta={job.hoursMeta}
                  yearHint={job.stub.periodStart.slice(0, 4)}
                  payroll={job.payroll}
                  workplaceName={job.workplace.name}
                  sample={sampleFor(jobs, job.id)}
                  nextLabel="Check this paycheck"
                  onRead={(shifts, hoursMeta) => update(job.id, { shifts, hoursMeta })}
                  onChange={(shifts) => update(job.id, { shifts })}
                  onNext={() => go({ kind: "job", id: job.id, step: "report" })}
                />
                <AllJobsHours jobs={jobs} />
              </div>
            )}

            {view.step === "report" && <JobReport job={job} jobs={jobs} reports={reports} name={name} onHours={() => setView({ kind: "job", id: job.id, step: "hours" })} onHome={() => go({ kind: "home" })} onAdd={() => go({ kind: "add" })} />}
          </div>
        </div>
      )}

    </div>
  );
}

function Stepper({ current, job, onStep }: { current: JobStep | "workplace"; job: Job | null; onStep: (s: JobStep) => void }) {
  const steps = [{ id: "workplace" as const, label: "Workplace" }, ...JOB_STEPS];
  const done = (id: JobStep | "workplace") => {
    if (!job) return false;
    if (id === "workplace") return true;
    if (id === "position") return hasPosition(job);
    if (id === "pay") return Boolean(job.stub);
    if (id === "hours") return job.shifts.length > 0;
    return false;
  };
  return (
    <ol className="mt-6 grid grid-cols-5 gap-2">
      {steps.map((s, i) => {
        const reachable = job !== null && s.id !== "workplace" && stepReachable(job, s.id);
        const isCurrent = s.id === current;
        return (
          <li key={s.id}>
            <button
              type="button"
              disabled={!reachable}
              onClick={() => s.id !== "workplace" && onStep(s.id)}
              aria-current={isCurrent ? "step" : undefined}
              className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-sm font-semibold sm:px-3 ${isCurrent ? "border-ink bg-card" : "border-line"} ${reachable || isCurrent || done(s.id) ? "" : "opacity-50"}`}
            >
              <span
                className={`grid size-6 shrink-0 place-items-center rounded-full font-mono text-xs ${done(s.id) && !isCurrent ? "bg-ok text-white" : isCurrent ? "bg-ink text-white" : "bg-line-soft"}`}
              >
                {done(s.id) && !isCurrent ? "✓" : i + 1}
              </span>
              <span className="hidden sm:inline">{s.label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function JobReport({
  job,
  jobs,
  reports,
  name,
  onHours,
  onHome,
  onAdd,
}: {
  job: Job;
  jobs: Job[];
  reports: { job: Job; report: ReturnType<typeof checkPaycheck> }[];
  name: string;
  onHours: () => void;
  onHome: () => void;
  onAdd: () => void;
}) {
  const report = reports.find((r) => r.job.id === job.id)?.report;
  if (!report) return null;
  const others = jobs.filter((j) => j.id !== job.id);
  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-4">
          <ReportSummary report={report} />
          <FindingsList report={report} shifts={job.shifts} />
        </div>
        <div className="space-y-6">
          <ExplainPanel key={`x-${job.id}`} report={report} name={name} />
          <AskBox key={`a-${job.id}`} report={report} />
          <LocationRulesNote city={job.city} employerType={job.employerType} placeName={job.workplace.place} heading={`Note: work rules at ${job.workplace.name}`} className="bg-card" />
        </div>
      </div>
      <NoteComposer key={`n-${job.id}`} report={report} name={name || "Me"} recipient={`${job.stub!.employer} payroll`} />
      <div className="flex flex-wrap gap-3">
        <Btn onClick={onHome}>Back to all workplaces</Btn>
        <Btn variant="secondary" onClick={onHours}>
          Change my hours
        </Btn>
        <Btn variant="secondary" onClick={onAdd}>
          + Add {others.length ? "another" : "a second"} workplace
        </Btn>
      </div>
      <GoingForward jobs={reports.map((r) => r.job)} report={report} />
    </div>
  );
}
