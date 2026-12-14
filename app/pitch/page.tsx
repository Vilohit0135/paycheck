import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, SiteFooter, SiteHeader } from "@/components/site";
import { money, moneyShort } from "@/lib/format";
import { checkPaycheck } from "@/lib/rules";
import { SAMPLE_HISTORY, SAMPLE_PROFILE, SAMPLE_SHIFTS, SAMPLE_STUB } from "@/lib/sample";
import { MarketModel } from "./MarketModel";

export const metadata: Metadata = {
  title: "Pitch: Paycheck Guard",
  description:
    "Payroll software uses AI to protect employers. Paycheck Guard points it at the worker: every paycheck checked, with the proof. The problem, the product, why now, the market and the plan.",
};

const report = checkPaycheck({ shifts: SAMPLE_SHIFTS, stub: SAMPLE_STUB, profile: SAMPLE_PROFILE });
const sinceJuly = SAMPLE_HISTORY.reduce((n, h) => n + h.amount, 0) + report.total;

const CHAPTERS = [
  { id: "problem", title: "The problem" },
  { id: "product", title: "The product" },
  { id: "different", title: "What sets us apart" },
  { id: "today", title: "Built and working" },
  { id: "why-now", title: "Why now" },
  { id: "market", title: "Market" },
  { id: "model", title: "Business model" },
  { id: "competition", title: "Competition" },
  { id: "moat", title: "Why we keep winning" },
  { id: "plan", title: "The plan" },
  { id: "risks", title: "Risks" },
  { id: "ask", title: "The ask" },
];

const n = (id: string) => CHAPTERS.findIndex((c) => c.id === id) + 1;

export default function PitchPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Cover />
        <Contents />
        <Problem />
        <Product />
        <Different />
        <Today />
        <WhyNow />
        <Market />
        <Model />
        <Competition />
        <Moat />
        <Plan />
        <Risks />
        <Ask />
      </main>
      <SiteFooter />
    </>
  );
}

function Spark({ className = "size-4" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={className} fill="currentColor">
      <path d="M8 0.8l1.5 4.6 4.7 1.6-4.7 1.6L8 13.2 6.5 8.6 1.8 7l4.7-1.6zM13.2 10.6l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z" />
    </svg>
  );
}

function Chapter({ id, title, lead, dark }: { id: string; title: string; lead?: React.ReactNode; dark?: boolean }) {
  return (
    <div className="max-w-3xl">
      <p className={`font-mono text-[0.95rem] ${dark ? "text-white/65" : "text-ink-soft"}`}>
        <span className="tabular-nums">{String(n(id)).padStart(2, "0")}</span> / {CHAPTERS.length}
      </p>
      <h2 id={id} className="mt-1 scroll-mt-24 text-[2.2rem] sm:text-[2.8rem]">
        {title}
      </h2>
      {lead && <div className={`mt-4 text-[1.1rem] ${dark ? "text-white/80" : "text-ink-soft"}`}>{lead}</div>}
    </div>
  );
}

function Cover() {
  return (
    <section className="bg-ink text-white">
      <div className="mx-auto max-w-6xl px-5 pt-20 pb-24 md:pt-28 md:pb-32">
        <p className="inline-flex items-center gap-2 text-white/70">
          <Spark className="size-4 text-mark" /> Paycheck Guard, investor pitch
        </p>
        <h1 className="mt-6 max-w-4xl text-[2.8rem] leading-[1.03] sm:text-[4.3rem]">
          Payroll software uses AI to protect employers. We point it at the worker.
        </h1>
        <p className="mt-8 max-w-2xl text-[1.2rem] text-white/80">
          80 million Americans are paid by the hour, and almost half of California&apos;s service workers had a wage violation
          last year. Paycheck Guard&apos;s AI reads every paystub, a rule engine checks it against state and city law and the
          worker&apos;s own record of hours, and the AI writes the note that gets the money back.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/example" variant="light">
            See the working product
          </ButtonLink>
          <ButtonLink href="/check" variant="outlineLight">
            Check a paycheck live
          </ButtonLink>
          <ButtonLink href="#ask" variant="outlineLight">
            Jump to the ask
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

function Contents() {
  return (
    <nav aria-label="Pitch contents" className="border-b border-line bg-card">
      <ol className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-2 px-5 py-4 text-[0.95rem]">
        {CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <Link href={`#${c.id}`} className="text-ink-soft hover:text-ink">
              <span className="font-mono tabular-nums">{i + 1}</span> {c.title}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Problem() {
  const funnel = [
    { n: "46%", label: "had a California wage-and-hour violation in the past year" },
    { n: "58%", label: "had a rest-break violation; 43% a meal-break violation" },
    { n: "22%", label: "of those affected complained to anyone at all" },
    { n: "2%", label: "of those who complained went to a state regulator" },
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Chapter
        id="problem"
        title="Wage theft is common, and almost never reported"
        lead="The money is real. What's missing is proof, and someone on the worker's side to read the paystub."
      />
      <div className="mt-12 grid gap-10 md:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="text-sm text-ink-soft">980 hourly service workers at 98 large California employers (Harvard Shift Project, 2024)</p>
          <ol className="mt-4 space-y-3">
            {funnel.map((f, i) => (
              <li key={f.n} className="flex items-center gap-4">
                <span
                  className={`grid h-14 w-28 shrink-0 place-items-center rounded-lg font-display text-[1.6rem] font-bold ${i === 3 ? "bg-mark text-ink" : "bg-ink text-white"}`}
                >
                  {f.n}
                </span>
                <span>{f.label}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-6">
          <div className="border-t-2 border-ink pt-5">
            <p className="font-display text-[2.6rem] leading-none font-bold">$52.5B</p>
            <p className="mt-2 text-ink-soft">
              lost to wage theft by low-wage US workers in 2025, by the Economic Policy Institute&apos;s estimate. Nearly $1B was
              recovered by agencies and the largest settlements.
            </p>
          </div>
          <div className="border-t-2 border-ink pt-5">
            <p className="font-display text-[2.6rem] leading-none font-bold">854 days</p>
            <p className="mt-2 text-ink-soft">
              median wait for a California wage claim decision, against a 135-day legal limit. Average award about $1,900 (State
              Auditor, 2024).
            </p>
          </div>
        </div>
      </div>
      <blockquote className="mt-14 border-l-4 border-mark pl-6">
        <p className="max-w-3xl font-display text-[1.7rem] leading-snug font-semibold sm:text-[2rem]">
          Workers don&apos;t track their hours, don&apos;t know their city&apos;s rules, and can&apos;t read their paystubs. Even when
          something feels off, they can&apos;t prove it.
        </p>
      </blockquote>
    </section>
  );
}

function Product() {
  const flow = [
    { who: "AI", title: "Reads", body: "Paystub photos, PDFs, schedule screenshots. Every line into structured data, checked by code." },
    { who: "Code", title: "Checks", body: "A California and city rule engine: minimum wage, daily overtime, meal and rest breaks, rounding, paystub contents." },
    { who: "AI", title: "Explains", body: "Each finding in plain English or Spanish, with the rule. Answers follow-up questions from the worker's own check." },
    { who: "Worker", title: "Acts", body: "A polite note to payroll, written by AI, sent by the worker. Then records requests, free legal help, a claim." },
  ];
  return (
    <section className="border-y border-line bg-card">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <Chapter
          id="product"
          title="AI reads. Rules check. AI explains. The worker acts."
          lead="Every payday, automatically: “all correct,” or exactly what may be missing, with the shift, the rule and the math."
        />
        <ol className="mt-12 grid gap-4 md:grid-cols-4">
          {flow.map((f, i) => (
            <li key={f.title} className={`relative rounded-2xl p-6 ${f.who === "AI" ? "bg-ai-bg" : f.who === "Code" ? "bg-paper" : "bg-ink text-white"}`}>
              <p className={`inline-flex items-center gap-1.5 text-sm font-semibold ${f.who === "AI" ? "text-ai" : f.who === "Worker" ? "text-mark" : "text-ink-soft"}`}>
                {f.who === "AI" && <Spark />}
                {f.who}
              </p>
              <h3 className="mt-1 text-[1.6rem]">
                {i + 1}. {f.title}
              </h3>
              <p className={`mt-2 ${f.who === "Worker" ? "text-white/80" : "text-ink-soft"}`}>{f.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-3xl text-ink-soft">
          The design choice that makes this trustworthy: the AI never decides what the law requires. It does the reading and
          writing that used to need a paralegal; deterministic code produces every dollar figure, with a citation a lawyer can
          check.
        </p>
      </div>
    </section>
  );
}

function Different() {
  const ot = report.findings.find((f) => f.id === "ot-rate");
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Chapter id="different" title="Three things nobody else does" lead="Hour tracking is a feature. These are why a worker tells a coworker about us." />
      <div className="mt-14 space-y-16">
        <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-center">
          <div>
            <h3 className="text-[1.9rem]">Snap a paystub, see the missing money in seconds</h3>
            <p className="mt-4 text-[1.05rem] text-ink-soft">
              The AI reads any paystub layout, the engine checks it against the worker&apos;s own log and 14 local minimum wages,
              and the report shows what may be missing. Our example worker&apos;s paystub looks fine at a glance. It is missing{" "}
              {money(report.total)}.
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-card p-6 shadow-[0_20px_50px_-30px_rgba(16,35,28,0.45)]">
            <p className="text-sm text-ink-soft">Maria, prep cook, Los Angeles · one paycheck</p>
            <ul className="mt-4 divide-y divide-line">
              {report.findings
                .filter((f) => f.amount > 0)
                .map((f) => (
                  <li key={f.id} className="flex items-center justify-between gap-3 py-3">
                    <span className="font-semibold">{f.title}</span>
                    <span className="font-mono">{money(f.amount)}</span>
                  </li>
                ))}
            </ul>
            <p className="mt-3 flex items-center justify-between border-t-2 border-ink pt-3 font-semibold">
              <span>Possible underpayment</span>
              <span className="found-mark font-mono text-lg">{money(report.total)}</span>
            </p>
          </div>
        </div>

        <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-center">
          <div>
            <h3 className="text-[1.9rem]">The AI writes the fix, in the worker&apos;s language</h3>
            <p className="mt-4 text-[1.05rem] text-ink-soft">
              A short, polite note to payroll with each item, the dates and the amount, in English or Spanish, friendly or firm.
              The worker sends it. Most errors are fixed on the next paycheck, without a complaint, a lawyer or an 854-day wait.
            </p>
          </div>
          <div className="rounded-2xl bg-ink p-6 text-white">
            <p className="inline-flex items-center gap-1.5 text-sm text-mark">
              <Spark /> Drafted by Claude, sent by Maria
            </p>
            <p className="mt-3 font-semibold">Question about my pay for Nov 23–Dec 6</p>
            <p className="mt-2 whitespace-pre-line text-white/80">
              {`Hi, I think a few things may have been missed on my paycheck:\n• ${ot?.title ?? "Overtime at the regular rate"}: about ${money(ot?.amount ?? 0)}\n• 3 meal breaks started after my 5th hour (Nov 23, Nov 30, Dec 3): about $55.50\nCould you take a look and correct it on my next paycheck? Thanks, Maria`}
            </p>
          </div>
        </div>

        <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-center">
          <div>
            <h3 className="text-[1.9rem]">Patterns across coworkers, for the groups that act on them</h3>
            <p className="mt-4 text-[1.05rem] text-ink-soft">
              A missed break is worth one hour of pay. The same practice across 14 coworkers is a case. Worker centers and unions
              see anonymous, opt-in patterns by employer, and the AI summarizes which ones are worth acting on together.
            </p>
          </div>
          <div className="rounded-2xl border border-ai/30 bg-ai-bg/50 p-6">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-ai">
              <Spark /> AI pattern finder · 14 members
            </p>
            <p className="mt-3 text-[1.05rem]">
              &ldquo;Meal breaks start after the 5th hour on lunch-rush shifts at all three locations. Daily overtime at Melrose is
              paid at the regular rate, which points to a payroll setting rather than one manager&apos;s mistake.&rdquo;
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const BUILT = [
  "AI paystub reader: photo, PDF or text",
  "AI timecard and schedule reader",
  "California rule engine with 14 local minimum wages",
  "Payday report with rule, math and confidence",
  "Plain-language explainer, English and Spanish",
  "Ask-about-your-paycheck assistant",
  "AI correction-note writer",
  "Running total across paydays",
  "Hour log with rest-break questions",
  "Worker center pattern view",
];

function Today() {
  return (
    <section className="bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-[1fr_1fr] md:items-center md:py-28">
        <div>
          <Chapter
            id="today"
            dark
            title="Not a deck. A working product."
            lead={
              <>
                Open the example dashboard and answer the rest-break question for Saturday: the total updates on the spot. Or check
                a paycheck yourself: upload a paystub, and Claude reads it live.
              </>
            }
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/example" variant="light">
              Open the example dashboard
            </ButtonLink>
            <ButtonLink href="/check" variant="outlineLight">
              Check a paycheck
            </ButtonLink>
          </div>
        </div>
        <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {BUILT.map((b) => (
            <li key={b} className="flex gap-2.5 border-t border-white/15 pt-3">
              <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-mark" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function WhyNow() {
  const reasons = [
    {
      title: "Reading a paystub got 100× cheaper",
      body: "A legacy pay-slip parser costs about $0.30 a document. A vision model reads one for as little as a tenth of a cent, and handles layouts no template covers. Free for workers is now a real business model.",
    },
    {
      title: "AI can finally explain law, safely",
      body: "Models write plain, accurate, bilingual explanations and letters. Paired with a deterministic rule engine, they can do it without inventing numbers.",
    },
    {
      title: "The law keeps moving",
      body: "California's minimum wage goes to $17.40 on January 1, 2027, 14 cities set their own, and rounding is before the state Supreme Court. Workers can't keep up. Software can.",
    },
    {
      title: "Worker groups have money and no tools",
      body: "California's outreach program funds 89 community groups ($25M announced in 2025). Foundations fund worker centers. None of them have software that documents wage cases at scale.",
    },
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Chapter id="why-now" title="Why now" lead="The idea isn't new. What changed is that AI makes it cheap and accurate enough to give away." />
      <div className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2">
        {reasons.map((r) => (
          <div key={r.title} className="border-t-2 border-ink pt-5">
            <h3 className="text-[1.5rem]">{r.title}</h3>
            <p className="mt-2 text-[1.05rem] text-ink-soft">{r.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Market() {
  return (
    <section className="border-y border-line bg-card">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <Chapter
          id="market"
          title="Size it yourself"
          lead={
            <>
              <p>
                80.3 million US workers are paid by the hour; 9.6 million in California. We start with roughly 2.1 million California
                retail and restaurant workers, where the rules are strongest and the most money is at stake.
              </p>
              <p className="mt-3">We haven&apos;t borrowed a headline number. Move the inputs and the model updates.</p>
            </>
          }
        />
        <div className="mt-12">
          <MarketModel />
        </div>
      </div>
    </section>
  );
}

const STREAMS = [
  {
    title: "Worker-group licenses",
    price: "Per organization, per year",
    body: "Worker centers and unions license enrollment, case documentation and the pattern view, often funded through their state outreach and foundation grants. Our primary revenue.",
    primary: true,
  },
  {
    title: "Free for workers",
    price: "$0",
    body: "Every paycheck checked, the report, the note. Trust and word of mouth on the shop floor come first.",
  },
  {
    title: "Paid actions",
    price: "Small one-off fees, later",
    body: "Evidence packets for a hearing, multi-employer history. Paid at the moment money is on the line, tested after the pilot.",
  },
  {
    title: "Legal directory",
    price: "Flat-fee listings, after counsel",
    body: "Wage-and-hour firms list in a directory the worker chooses from. No per-case referral fees: California restricts them.",
  },
];

function Model() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Chapter
        id="model"
        title="Free for workers. Paid by the groups that protect them."
        lead="Freemium consumer apps convert about 2%. Worker organizations already pay for member tools, and missed-break claims are worth most when grouped."
      />
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STREAMS.map((s) => (
          <div key={s.title} className={`flex flex-col rounded-2xl p-6 ${s.primary ? "bg-ink text-white" : "border border-line bg-card"}`}>
            <h3 className="text-[1.35rem]">{s.title}</h3>
            <p className={`mt-1 font-semibold ${s.primary ? "text-mark" : ""}`}>{s.price}</p>
            <p className={`mt-3 ${s.primary ? "text-white/75" : "text-ink-soft"}`}>{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

type Mark = "yes" | "partly" | "no";
const CAPABILITIES = ["Built for US workers", "State and city law", "Reads paystubs with AI", "Worker's own hour log", "Drafts the fix", "Patterns for worker groups"];
const RIVALS: { name: string; what: string; marks: Mark[]; gap: string; us?: boolean }[] = [
  { name: "Paycheck Guard", what: "Check every paycheck, get it back", marks: ["yes", "yes", "yes", "yes", "yes", "yes"], gap: "The whole loop, worker-side", us: true },
  { name: "WAC (UK)", what: "Shift logging and pay checks", marks: ["no", "no", "partly", "yes", "no", "no"], gap: "UK only. 11.5M shifts tracked by Apr 2025 prove demand" },
  { name: "US DOL WorkWise Timesheet", what: "Government hours app", marks: ["yes", "partly", "no", "yes", "no", "no"], gap: "Federal rules only; no paystubs, tips or state law" },
  { name: "Reclamo AI", what: "NY legal aid assistant", marks: ["yes", "partly", "no", "no", "partly", "no"], gap: "New York only; education and referral" },
  { name: "Scheduling and payroll tools", what: "Homebase, Deputy, TeamBridge", marks: ["no", "partly", "no", "partly", "no", "no"], gap: "Compliance alerts go to managers, not workers" },
  { name: "ChatGPT and chatbots", what: "Explain rules if asked", marks: ["partly", "partly", "partly", "no", "partly", "no"], gap: "No record, no rule engine, no memory of your paychecks" },
];

function MarkCell({ m }: { m: Mark }) {
  if (m === "yes")
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-ok">
        <svg aria-hidden viewBox="0 0 16 16" className="size-4">
          <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Yes
      </span>
    );
  if (m === "partly") return <span className="text-presumed">Partly</span>;
  return <span className="text-ink-soft/70">No</span>;
}

function Competition() {
  return (
    <section className="border-y border-line bg-card">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <Chapter
          id="competition"
          title="No funded US company is on the worker's side of the paystub"
          lead="Employer tools are well funded. Worker tools are nonprofits, government apps and solo projects, each covering a slice."
        />
        <div className="mt-12 overflow-x-auto rounded-2xl border border-line bg-card">
          <table className="w-full min-w-[960px] text-left text-[0.95rem]">
            <thead>
              <tr className="border-b border-line align-bottom">
                <th scope="col" className="w-[230px] p-4 font-semibold">
                  Who
                </th>
                {CAPABILITIES.map((c) => (
                  <th key={c} scope="col" className="p-4 font-semibold">
                    {c}
                  </th>
                ))}
                <th scope="col" className="p-4 font-semibold">
                  The gap
                </th>
              </tr>
            </thead>
            <tbody>
              {RIVALS.map((r) => (
                <tr key={r.name} className={`border-b border-line last:border-b-0 ${r.us ? "bg-mark/35" : ""}`}>
                  <th scope="row" className="p-4 align-top font-normal">
                    <span className={`block font-semibold ${r.us ? "font-display text-[1.15rem]" : ""}`}>{r.name}</span>
                    <span className="text-sm text-ink-soft">{r.what}</span>
                  </th>
                  {r.marks.map((m, i) => (
                    <td key={CAPABILITIES[i]} className="p-4 align-top">
                      <MarkCell m={m} />
                    </td>
                  ))}
                  <td className="p-4 align-top text-ink-soft">{r.gap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-ink-soft">Based on what each product says it does, researched December 2026.</p>
      </div>
    </section>
  );
}

const MOATS = [
  {
    title: "The rules library",
    body: "Machine-readable wage law for every state and major city, with dated rates and a test suite reviewed by employment lawyers. It changes every January and July, and it is slow to build and hard to copy well.",
  },
  {
    title: "The worker's own record",
    body: "Months of timestamped, tamper-evident hours and break answers that nobody else has. It becomes more valuable as evidence the longer a worker uses it.",
  },
  {
    title: "Trusted distribution",
    body: "Worker centers and unions enroll members in person, in their language. Prior worker apps died without it; we build it in from the pilot.",
  },
  {
    title: "Pattern data, by choice",
    body: "Anonymous, opt-in: which pay errors happen at which kinds of employers. It finds problems faster for every member. Useful, never required.",
  },
];

function Moat() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Chapter
        id="moat"
        title="Why we keep winning once we're in"
        lead="A chatbot can explain overtime once. It can't keep a year of hours, apply 14 city rates on the right dates, or show a pattern across a workplace."
      />
      <div className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2">
        {MOATS.map((m) => (
          <div key={m.title} className="border-t-2 border-ink pt-5">
            <h3 className="text-[1.5rem]">{m.title}</h3>
            <p className="mt-2 text-[1.05rem] text-ink-soft">{m.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const PHASES = [
  {
    when: "Done",
    title: "Proof of concept",
    status: "done" as const,
    items: ["Workplace setup on a map, rules pulled by address", "AI paystub and timecard readers", "California rule engine, 14 cities", "Payroll connection flow (demo data)", "Report, explainer, note writer, assistant", "Worker center pattern view"],
  },
  {
    when: "Weeks 1 to 5",
    title: "Accuracy",
    status: "next" as const,
    items: [
      "Rule engine tested against ~60 attorney-reviewed scenarios",
      "Paystub reading benchmarked on 50 to 100 real stubs",
      "Counsel on wording, privacy and referrals",
      "January 1, 2027 rates live",
    ],
  },
  {
    when: "Weeks 6 to 10",
    title: "Pilot",
    status: "next" as const,
    items: ["100 workers through 2 Los Angeles worker centers", "Spanish-first, enrolled in person", "Phone app with arrival reminders", "Payroll-data partner (Argyle or similar) for pilot users", "First license priced with partners"],
  },
  {
    when: "After the pilot",
    title: "Scale",
    status: "later" as const,
    items: ["LA and SF fair-scheduling rules", "New York and Washington", "Payroll connections for every worker", "Union member benefit deals"],
  },
];

function Plan() {
  const measures = [
    "Share of workers with a possible underpayment found in month one (target: a third)",
    "Accuracy against attorney review, by rule",
    "Share who upload a second paycheck",
    "Share of correction notes that get money paid",
    "Coworkers invited per worker",
  ];
  return (
    <section className="border-y border-line bg-card">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <Chapter id="plan" title="Ten weeks to 100 workers and attorney-checked accuracy" lead="The product exists. The next ten weeks are about being right and being used." />
        <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {PHASES.map((p) => (
            <li
              key={p.title}
              className={`rounded-2xl p-6 ${p.status === "done" ? "bg-ink text-white" : p.status === "next" ? "border-2 border-ink bg-card" : "border border-dashed border-line bg-card"}`}
            >
              <p className={p.status === "done" ? "text-mark" : "text-ink-soft"}>{p.when}</p>
              <h3 className="mt-1 text-[1.45rem]">{p.title}</h3>
              <ul className={`mt-4 space-y-2.5 ${p.status === "done" ? "text-white/85" : "text-ink-soft"}`}>
                {p.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <div className="mt-14 grid gap-10 md:grid-cols-2">
          <div>
            <h3 className="text-[1.5rem]">How we reach workers</h3>
            <ul className="mt-4 space-y-3 text-[1.05rem] text-ink-soft">
              <li>
                <span className="font-semibold text-ink">Worker centers and unions.</span> In-person enrollment, in Spanish and
                English. They meet the workers and need the tool.
              </li>
              <li>
                <span className="font-semibold text-ink">Coworker to coworker.</span> &ldquo;This found $200 I was owed&rdquo;
                spreads through a shift, and coworkers often share the same issue.
              </li>
              <li>
                <span className="font-semibold text-ink">Search.</span> People already search &ldquo;California meal break pay.&rdquo;
                A page per rule and city brings them in.
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-[1.5rem]">How we&apos;ll know it works</h3>
            <ul className="mt-4 space-y-3 text-[1.05rem] text-ink-soft">
              {measures.map((m) => (
                <li key={m} className="flex gap-2.5">
                  <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-ink" />
                  {m}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

const RISKS = [
  {
    risk: "Paid lawyer referrals",
    answer:
      "California restricts per-case referral fees, so the pilot refers workers to free legal aid and worker centers. Any later directory charges flat listing fees, after counsel review.",
  },
  {
    risk: "Looks like legal advice",
    answer:
      "Results are “possible underpayments” with the rule and math shown. The worker reviews and sends everything. Counsel reviews all output wording before launch.",
  },
  {
    risk: "A wrong number",
    answer: "AI never computes amounts. The rule engine is tested against attorney-reviewed scenarios, and we publish error rates by rule.",
  },
  {
    risk: "Fear of retaliation",
    answer:
      "Private by default; the first step is a friendly note, not a complaint. California presumes retaliation within 90 days of raising a pay issue, and the app says so.",
  },
  {
    risk: "Location data",
    answer: "Optional, used only as a reminder near the workplace, never sold. Paystub SSNs and bank numbers are blanked when read.",
  },
  {
    risk: "Worker apps that nobody uses",
    answer: "Prior government apps relied on downloads. We enroll through worker groups and measure second-payday retention from week one.",
  },
];

function Risks() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
      <Chapter id="risks" title="What could go wrong, and our answer" />
      <dl className="mt-12 divide-y divide-line border-y border-line">
        {RISKS.map((r) => (
          <div key={r.risk} className="grid gap-2 py-5 md:grid-cols-[1fr_2fr] md:gap-10">
            <dt className="font-display text-[1.3rem] font-semibold">{r.risk}</dt>
            <dd className="text-[1.05rem] text-ink-soft">{r.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const ASKS = [
  { title: "Prove it with 100 workers", body: "Two Los Angeles worker centers, ten weeks, and real money found for at least a third of workers." },
  { title: "Make the rules bulletproof", body: "Employment lawyers review the engine and the wording. California first, then New York and Washington." },
  { title: "Open the worker-group channel", body: "Sign the first paying licenses and co-apply with partners for outreach funding." },
];

function Ask() {
  return (
    <section className="bg-ink text-white">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <Chapter
          id="ask"
          dark
          title="Back the first AI built for the worker's side of the paycheck"
          lead="The product works. The problem is common, costly and unserved. Your investment takes us from proof of concept to 100 workers and paying partners in ten weeks."
        />
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {ASKS.map((a, i) => (
            <li key={a.title} className="border-t-2 border-mark pt-5">
              <p className="font-display text-[1.6rem] font-bold text-mark tabular-nums">{i + 1}</p>
              <h3 className="mt-1 text-[1.45rem]">{a.title}</h3>
              <p className="mt-2 text-white/75">{a.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-16 max-w-3xl font-display text-[1.8rem] leading-snug font-semibold sm:text-[2.2rem]">
          Payroll software protects employers. Paycheck Guard checks every paycheck for the worker, and shows the money
          they&apos;re owed, with the proof.
        </p>
        <p className="mt-4 text-white/60">
          Our example worker: {money(report.total)} on one paycheck, {moneyShort(sinceJuly)} since July.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/example" variant="light">
            See the working product
          </ButtonLink>
          <ButtonLink href="/" variant="outlineLight">
            Read the product page
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
