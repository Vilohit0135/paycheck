"use client";

import { useEffect, useRef, useState } from "react";
import { PaystubDoc } from "@/components/report/PaystubDoc";
import { AiBadge, Btn, inputCls, Notice, postJson, SparkIcon, Spinner } from "@/components/ui";
import { money, shortDate } from "@/lib/format";
import { stubArithmetic } from "@/lib/paystub";
import { quickCheck } from "@/lib/rules";
import { PAYROLL_PROVIDERS, type SampleJob } from "@/lib/sample";
import type { AiSource, Paystub, Profile } from "@/lib/types";
import type { Workplace } from "@/lib/workplace";
import type { Position } from "./PositionStep";
import { CheckRow, readFile, SourceTabs, StepCard, type ReadMeta, type Upload } from "./shared";

export type StubMeta = ReadMeta & { origin: "payroll" | "ai" };
type Mode = "connect" | "upload" | "paste" | "sample";

function words(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !["kitchen", "store", "restaurant", "company", "location", "the"].includes(w));
}

function sameEmployer(a: string, b: string): boolean {
  const wa = words(a);
  return words(b).some((w) => wa.includes(w));
}

function ConnectPayroll({ employer, onDone }: { employer: string; onDone: (provider: string) => void }) {
  const [provider, setProvider] = useState<string | null>(null);
  const [stage, setStage] = useState(-1);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const stages = provider
    ? [`Opening a secure ${provider} sign-in`, "Signed in. Finding your employer", `Found ${employer}. Pulling your paystubs`, "Pulling your timeclock punches", "Connected"]
    : [];

  function connect() {
    if (!provider) return;
    setStage(0);
    stages.forEach((_, i) => {
      timers.current.push(
        window.setTimeout(() => {
          setStage(i);
          if (i === stages.length - 1) onDone(provider);
        }, 650 * i + 400),
      );
    });
  }

  if (stage >= 0) {
    return (
      <ol className="space-y-2 rounded-xl border border-line bg-paper p-4 text-sm" aria-live="polite">
        {stages.map((label, i) => {
          const last = stages.length - 1;
          const done = i < stage || stage === last;
          const current = i === stage && !done;
          return (
            <li key={label} className={`flex items-center gap-2 ${i > stage ? "text-ink-soft/50" : ""}`}>
              <span className={`grid size-5 place-items-center rounded-full text-[0.65rem] ${done ? "bg-ok text-white" : current ? "bg-ink text-white" : "bg-line-soft"}`}>
                {done ? "✓" : current ? "…" : ""}
              </span>
              {label}
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold">Who runs your payroll?</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {PAYROLL_PROVIDERS.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={provider === p}
            onClick={() => setProvider(p)}
            className={`rounded-lg border px-3 py-3 text-sm font-semibold ${provider === p ? "border-ink bg-mark/50" : "border-line hover:border-ink-soft"}`}
          >
            {p}
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-paper p-4 text-sm text-ink-soft">
        <p>
          In the app, a secure sign-in window from our payroll-data partner (a service like Argyle) opens here. You sign in to your payroll
          account there; <strong className="text-ink">we never see your password</strong>, and you can disconnect at any time. Every new
          paystub then arrives on its own, with your timeclock punches.
        </p>
        <p className="mt-2 text-xs">Demo: no real connection is made. It returns Maria&apos;s sample data.</p>
      </div>
      <Btn onClick={connect} disabled={!provider}>
        Connect {provider ?? "payroll"}
      </Btn>
    </div>
  );
}

export function VerifyStep({
  workplace,
  position,
  profile,
  stub,
  meta,
  payroll,
  sample,
  onStub,
  onConnected,
  onNext,
  nextLabel = "Looks right. Next: my hours",
}: {
  workplace: Workplace;
  position: Position;
  profile: Profile;
  stub: Paystub | null;
  meta: StubMeta | null;
  payroll: string | null;
  sample: SampleJob;
  onStub: (s: Paystub, m: StubMeta) => void;
  onConnected: (provider: string) => void;
  onNext: () => void;
  nextLabel?: string;
}) {
  const [mode, setMode] = useState<Mode>("connect");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function read(upload: Upload) {
    setBusy(true);
    setError(null);
    try {
      const res = await postJson<{ stub: Paystub; unclear: string[]; source: AiSource }>("/api/paystub", upload);
      onStub(res.stub, { source: res.source, unclear: res.unclear, notice: res.notice, origin: "ai" });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const quick = stub ? quickCheck(stub, profile) : null;
  const rateMatches = stub && position.rate != null && stub.baseRate != null ? Math.abs(stub.baseRate - position.rate) < 0.005 : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <StepCard
        title="Check your pay"
        badge={<AiBadge label="AI paystub reader" />}
        lead="Connect your payroll once and every paystub comes in by itself. Or add one paystub now as a photo, PDF or pasted text, and Claude reads it."
      >
        {payroll ? (
          <div className="space-y-3">
            <Notice>
              <strong>{payroll} connected.</strong> New paystubs will arrive on their own every payday.
            </Notice>
            <div className="rounded-xl border border-line p-4 text-sm">
              <p className="font-semibold">What came in</p>
              <ul className="mt-2 space-y-1.5">
                <CheckRow ok>Your paystubs for 2026. Older ones go into your running total.</CheckRow>
                <CheckRow ok>{sample.timeclock.length} timeclock shifts for this pay period, to compare with your own times</CheckRow>
                <CheckRow ok>Your rate, pay schedule (every 2 weeks) and employer details</CheckRow>
                <CheckRow ok={false} warn>
                  Break times aren&apos;t in payroll data. You&apos;ll add those with your hours.
                </CheckRow>
              </ul>
            </div>
            <button type="button" className="text-sm underline underline-offset-4" onClick={() => setMode("upload")}>
              Add a paystub another way instead
            </button>
          </div>
        ) : null}
        {(!payroll || mode !== "connect") && (
          <>
            <SourceTabs
              value={mode}
              onChange={setMode}
              options={[
                { id: "connect", label: "Connect payroll", hint: "automatic" },
                { id: "upload", label: "Photo or PDF" },
                { id: "paste", label: "Paste text" },
                { id: "sample", label: "Sample paystub" },
              ]}
            />
            <div className="mt-4">
              {mode === "connect" && !payroll && (
                <ConnectPayroll
                  employer={sample.stub.employer}
                  onDone={(p) => {
                    onConnected(p);
                    onStub(sample.stub, { source: "demo", unclear: [], origin: "payroll" });
                  }}
                />
              )}
              {mode === "upload" && (
                <label className="block cursor-pointer rounded-xl border-2 border-dashed border-line p-8 text-center hover:border-ink-soft">
                  <span className="block font-semibold">{busy ? "Reading…" : "Take a photo or choose a PDF of your paystub"}</span>
                  <span className="mt-1 block text-sm text-ink-soft">JPG, PNG, WEBP or PDF, up to 10 MB. Needs Claude connected.</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
                    capture="environment"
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
                    className={`${inputCls} min-h-48 font-mono text-xs`}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Copy your paystub from your payroll website and paste it here"
                  />
                  <Btn onClick={() => read({ text })} disabled={busy || !text.trim()}>
                    {busy ? <Spinner /> : <SparkIcon />} Read it
                  </Btn>
                </div>
              )}
              {mode === "sample" && (
                <div className="space-y-3">
                  <pre className="stub-paper max-h-56 overflow-auto rounded-lg border border-line p-3 font-mono text-[0.7rem] leading-5">{sample.stubText}</pre>
                  <Btn onClick={() => read({ text: sample.stubText })} disabled={busy}>
                    {busy ? <Spinner /> : <SparkIcon />} Read the sample paystub
                  </Btn>
                </div>
              )}
            </div>
          </>
        )}
        {error && (
          <div className="mt-3">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
      </StepCard>

      <section>
        {stub && quick ? (
          <div className="fade-in space-y-4">
            <div className={`rounded-2xl p-5 ${quick.total > 0 ? "bg-ink text-white" : "border border-line bg-card"}`}>
              <p className={`text-xs font-semibold tracking-wide uppercase ${quick.total > 0 ? "text-white/70" : "text-ink-soft"}`}>Quick check, from the paystub alone</p>
              <p className="mt-1 font-display text-[2rem] leading-tight font-bold">
                {quick.total > 0 ? (
                  <>
                    <span className="text-mark">{money(quick.total)}</span> possible underpayment
                  </>
                ) : (
                  "Nothing wrong on the paystub itself"
                )}
              </p>
              <ul className="mt-3 space-y-1 text-sm">
                {quick.items.map((i) => (
                  <CheckRow key={i.label} ok={i.ok}>
                    {i.label}
                    {i.amount > 0 && <span className="font-mono"> · {money(i.amount)}</span>}
                  </CheckRow>
                ))}
              </ul>
              <p className={`mt-3 text-sm ${quick.total > 0 ? "text-white/80" : "text-ink-soft"}`}>
                Add your hours next to check meal breaks, rest breaks, rounding and unpaid time. That&apos;s where most missing pay hides.
              </p>
            </div>

            <div className="rounded-xl border border-line bg-card p-4 text-sm">
              <p className="flex flex-wrap items-center gap-2 font-semibold">
                {meta?.origin === "payroll" ? `From ${payroll ?? "payroll"}, checked against what you told us` : <>Read by <AiBadge source={meta?.source} />, checked against what you told us</>}
              </p>
              <ul className="mt-2 space-y-1">
                <CheckRow ok={sameEmployer(stub.employer, workplace.name)} warn>
                  Employer: {stub.employer}
                  {sameEmployer(stub.employer, workplace.name) ? " matches your workplace" : ` (you picked ${workplace.name}; is this the same business?)`}
                </CheckRow>
                {rateMatches != null && (
                  <CheckRow ok={rateMatches} warn>
                    Rate on the paystub {money(stub.baseRate ?? 0)}
                    {rateMatches ? " matches your rate" : ` but you told us ${money(position.rate ?? 0)}`}
                  </CheckRow>
                )}
                <CheckRow ok>
                  Pay period {shortDate(stub.periodStart)} to {shortDate(stub.periodEnd)}, paid {shortDate(stub.payDate)}
                </CheckRow>
                {stubArithmetic(stub).map((c) => (
                  <CheckRow key={c.label} ok={c.ok}>
                    <span className="font-mono text-xs">{c.label}</span>
                  </CheckRow>
                ))}
              </ul>
              {meta?.unclear.length ? <p className="mt-2 text-presumed">Check these: {meta.unclear.join("; ")}</p> : null}
              {meta?.notice && <p className="mt-2 text-xs text-ink-soft">{meta.notice}</p>}
            </div>

            <details className="rounded-xl border border-line bg-card p-4 text-sm">
              <summary className="cursor-pointer font-semibold">See the paystub</summary>
              <div className="mt-3">
                <PaystubDoc stub={stub} compact />
              </div>
            </details>

            <Btn onClick={onNext}>{nextLabel}</Btn>
          </div>
        ) : (
          <div className="grid h-full min-h-60 place-items-center rounded-2xl border border-dashed border-line p-6 text-center text-ink-soft">
            Your paystub will appear here, checked against your workplace and rate, with a quick first result.
          </div>
        )}
      </section>
    </div>
  );
}
