"use client";

import { useEffect, useMemo, useState } from "react";
import { AskBox, ExplainPanel, NoteComposer } from "@/components/report/AiPanels";
import { GroupView, RunningTotal } from "@/components/report/Charts";
import { PaystubDoc } from "@/components/report/PaystubDoc";
import { FindingsList, ReportSummary, ShiftTable } from "@/components/report/Report";
import { AiBadge, AiStatus } from "@/components/ui";
import { dayLabel, longDate, money, shortDate } from "@/lib/format";
import { stubArithmetic } from "@/lib/paystub";
import { checkPaycheck } from "@/lib/rules";
import { SAMPLE_GROUP, SAMPLE_HISTORY, SAMPLE_JOB, SAMPLE_PROFILE, SAMPLE_SHIFTS, SAMPLE_STUB } from "@/lib/sample";
import type { Shift } from "@/lib/types";

type Tab = "report" | "hours" | "stub" | "total" | "fix" | "group";
const TABS: { id: Tab; label: string }[] = [
  { id: "report", label: "Payday report" },
  { id: "hours", label: "Hours log" },
  { id: "stub", label: "Paystub" },
  { id: "total", label: "Running total" },
  { id: "fix", label: "Get it back" },
  { id: "group", label: "Worker center view" },
];

export function ExampleDashboard() {
  const [shifts, setShifts] = useState<Shift[]>(SAMPLE_SHIFTS);
  const [tab, setTab] = useState<Tab>("report");
  const [toast, setToast] = useState<string | null>(null);
  const report = useMemo(() => checkPaycheck({ shifts, stub: SAMPLE_STUB, profile: SAMPLE_PROFILE }), [shifts]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  function answerRest(shiftId: string, breaks: number) {
    const next = shifts.map((s) => (s.id === shiftId ? { ...s, restBreaks: breaks } : s));
    const after = checkPaycheck({ shifts: next, stub: SAMPLE_STUB, profile: SAMPLE_PROFILE });
    const shift = shifts.find((s) => s.id === shiftId);
    const diff = after.total - report.total;
    setShifts(next);
    setToast(
      diff > 0.005
        ? `Logged. A missed rest break on ${shift ? dayLabel(shift.date) : "that day"} adds ${money(diff)}.`
        : `Logged. You got every break you were owed on ${shift ? dayLabel(shift.date) : "that day"}.`,
    );
  }

  const pending = shifts.find((s) => report.unansweredRest.includes(s.id));
  const pendingRequired = pending ? report.shifts.find((r) => r.shiftId === pending.id)?.restRequired ?? 2 : 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-16">
      <section className="flex flex-wrap items-end justify-between gap-4 pt-8">
        <div>
          <p className="text-sm text-ink-soft">
            {SAMPLE_JOB.role} · {SAMPLE_JOB.employer} · {SAMPLE_JOB.location}
          </p>
          <h1 className="mt-1 text-[2.2rem] sm:text-[2.6rem]">Hi Maria. Payday was {longDate(report.payDate)}.</h1>
        </div>
        <AiStatus />
      </section>

      {pending && (
        <div className="fade-in mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-presumed/30 bg-presumed-bg p-4 sm:p-5">
          <p>
            <span className="font-semibold">One quick question about {dayLabel(pending.date)}.</span>{" "}
            <span className="text-ink-soft">How many uninterrupted 10-minute rest breaks did you get? You were owed {pendingRequired}.</span>
          </p>
          <span className="flex gap-2">
            {Array.from({ length: pendingRequired + 1 }, (_, n) => (
              <button
                key={n}
                type="button"
                onClick={() => answerRest(pending.id, n)}
                className="min-w-11 rounded-lg border border-ink/20 bg-card px-3 py-2 font-mono font-semibold hover:border-ink"
              >
                {n}
              </button>
            ))}
          </span>
        </div>
      )}

      <div id="tabs" role="tablist" aria-label="Dashboard sections" className="mt-8 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px shrink-0 border-b-2 px-3.5 py-2.5 text-[0.95rem] font-semibold whitespace-nowrap ${tab === t.id ? "border-ink text-ink" : "border-transparent text-ink-soft hover:text-ink"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8" role="tabpanel">
        {tab === "report" && (
          <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
            <div className="space-y-4">
              <ReportSummary report={report} flash />
              <FindingsList report={report} shifts={shifts} />
            </div>
            <div className="space-y-6">
              <ExplainPanel key={report.total} report={report} name={SAMPLE_PROFILE.name} />
              <AskBox report={report} />
            </div>
          </div>
        )}

        {tab === "hours" && (
          <div className="space-y-6">
            <div className="max-w-3xl">
              <h2 className="text-[1.7rem]">Maria&apos;s own record</h2>
              <p className="mt-2 text-ink-soft">
                Her phone reminds her to tap in when she arrives and out when she leaves; she confirms each shift and answers
                one question about breaks. The employer can&apos;t see or change this log. Edits are added as new entries, and
                the original is kept.
              </p>
            </div>
            <ShiftTable shifts={shifts} report={report} onAnswerRest={answerRest} />
            <EvidenceCard />
          </div>
        )}

        {tab === "stub" && (
          <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
            <PaystubDoc stub={SAMPLE_STUB} regularRate={report.regularRate} />
            <div className="space-y-4">
              <section className="rounded-2xl border border-line bg-card p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[1.3rem]">What the AI read</h3>
                  <AiBadge label="AI paystub reader" />
                </div>
                <p className="mt-1 text-sm text-ink-soft">
                  Maria took a photo of her paystub. Claude read every line into structured fields; she confirmed them.
                </p>
                <dl className="mt-4 grid grid-cols-[9rem_1fr] gap-y-1.5 text-sm">
                  <dt className="text-ink-soft">Pay period</dt>
                  <dd>
                    {shortDate(SAMPLE_STUB.periodStart)} to {shortDate(SAMPLE_STUB.periodEnd)}
                  </dd>
                  <dt className="text-ink-soft">Base rate</dt>
                  <dd className="font-mono">{money(SAMPLE_STUB.baseRate ?? 0)}</dd>
                  {SAMPLE_STUB.earnings.map((e) => (
                    <div key={e.label} className="contents">
                      <dt className="text-ink-soft">{e.label}</dt>
                      <dd className="font-mono">
                        {e.hours} h × {money(e.rate ?? 0)} = {money(e.amount)}
                      </dd>
                    </div>
                  ))}
                  <dt className="text-ink-soft">Employer address</dt>
                  <dd className="text-owed">Not on the paystub</dd>
                </dl>
              </section>
              <section className="rounded-2xl border border-line bg-card p-5">
                <h3 className="text-[1.3rem]">Checked in code, not trusted</h3>
                <p className="mt-1 text-sm text-ink-soft">After the AI reads a paystub, plain code checks the arithmetic, so a misread number is caught.</p>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {stubArithmetic(SAMPLE_STUB).map((c) => (
                    <li key={c.label} className="flex gap-2">
                      <span className={c.ok ? "text-ok" : "text-owed"}>{c.ok ? "✓" : "✗"}</span>
                      <span className="font-mono">{c.label}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        )}

        {tab === "total" && <RunningTotal history={SAMPLE_HISTORY} current={{ payDate: report.payDate, amount: report.total }} />}

        {tab === "fix" && (
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <NoteComposer report={report} name={SAMPLE_PROFILE.name} recipient="Larkspur payroll" />
            <Plan />
          </div>
        )}

        {tab === "group" && (
          <div className="space-y-4">
            <p className="max-w-3xl text-ink-soft">
              What {SAMPLE_GROUP.org} sees for members who chose to share. Worker centers and unions license this view to spot
              company-wide practices and bring one strong group case instead of 14 small ones.
            </p>
            <GroupView group={SAMPLE_GROUP} />
          </div>
        )}
      </div>

      {toast && (
        <div role="status" className="fade-in fixed inset-x-0 bottom-5 z-30 mx-auto w-fit max-w-[92vw] rounded-xl bg-ink px-5 py-3 text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

function EvidenceCard() {
  const chain = [
    { at: "Dec 3, 10:57 am", what: "Arrived (location reminder, confirmed)", hash: "a3f9…41c2" },
    { at: "Dec 3, 7:15 pm", what: "Left, 1 rest break reported", hash: "7be0…9d13" },
    { at: "Dec 3, 9:02 pm", what: "Note added: lunch rush ran long. Original kept.", hash: "c51d…02af" },
  ];
  return (
    <section className="grid gap-6 rounded-2xl border border-line bg-card p-5 sm:p-6 md:grid-cols-[1fr_1.2fr]">
      <div>
        <h3 className="text-[1.3rem]">Built to hold up as evidence</h3>
        <p className="mt-2 text-sm text-ink-soft">
          California lets workers prove their hours with their own records when the employer&apos;s are incomplete. Each entry
          here is sealed with a fingerprint of the one before it and timestamped by the server, so nobody, including Maria,
          can quietly change history. Exports come as a packet a lawyer or the Labor Commissioner can read.
        </p>
      </div>
      <ol className="space-y-2 font-mono text-xs">
        {chain.map((c) => (
          <li key={c.hash} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-paper px-3 py-2">
            <span>
              <span className="text-ink-soft">{c.at}</span> · {c.what}
            </span>
            <span className="rounded bg-card px-1.5 py-0.5 text-ink-soft">#{c.hash}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Plan() {
  const steps = [
    { title: "A friendly note", body: "Most mistakes are fixed here, on the next paycheck. Maria got $166.63 back this way since July.", now: true },
    { title: "Ask for the records", body: "If nothing changes in two weeks, request payroll records (Labor Code 226(b)) and the personnel file (1198.5). Letters drafted for you." },
    { title: "Bring in a worker center", body: "Free help. If coworkers have the same issue, a group case is stronger, and wage-and-hour lawyers work for nothing up front." },
    { title: "State wage claim", body: "Free, but slow: a 2024 state audit found a median of about 854 days to a decision. Your evidence packet is ready if you need it." },
  ];
  return (
    <section className="rounded-2xl bg-ink p-5 text-white sm:p-6">
      <h3 className="text-[1.5rem]">A plan, not just an alert</h3>
      <p className="mt-1 text-sm text-white/70">Maria decides at every step. The app never contacts her employer.</p>
      <ol className="mt-5 space-y-4">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <span className={`grid size-7 shrink-0 place-items-center rounded-full font-mono text-sm font-semibold ${s.now ? "bg-mark text-ink" : "border border-white/30"}`}>
              {i + 1}
            </span>
            <span>
              <span className="block font-semibold">{s.title}</span>
              <span className="block text-sm text-white/75">{s.body}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-5 border-t border-white/15 pt-4 text-sm text-white/70">
        Raising a pay question is protected. In California, being fired, cut or punished within 90 days of raising one is
        presumed to be retaliation.
      </p>
    </section>
  );
}
