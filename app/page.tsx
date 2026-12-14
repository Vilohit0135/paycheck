import { ButtonLink, SiteFooter, SiteHeader } from "@/components/site";
import { PaystubDoc } from "@/components/report/PaystubDoc";
import { dayLabel, money, moneyShort } from "@/lib/format";
import { checkPaycheck } from "@/lib/rules";
import { SAMPLE_GROUP, SAMPLE_HISTORY, SAMPLE_PROFILE, SAMPLE_SHIFTS, SAMPLE_STUB } from "@/lib/sample";

const report = checkPaycheck({ shifts: SAMPLE_SHIFTS, stub: SAMPLE_STUB, profile: SAMPLE_PROFILE });
const sinceJuly = SAMPLE_HISTORY.reduce((n, h) => n + h.amount, 0) + report.total;

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Stats />
        <HowSection />
        <AiSection />
        <ReportSection />
        <RulesSection />
        <RecordSection />
        <PlanSection />
        <GroupSection />
        <RoadmapSection />
        <TrustSection />
        <ClosingSection />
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

function AiChip({ children = "AI" }: { children?: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-ai-bg px-2 py-0.5 text-xs font-semibold text-ai">
      <Spark className="size-3.5" />
      {children}
    </span>
  );
}

function SectionHeading({ id, kicker, title, children }: { id?: string; kicker?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="max-w-2xl">
      {kicker && <p className="text-sm font-semibold tracking-wide text-ink-soft uppercase">{kicker}</p>}
      <h2 id={id} className="mt-2 scroll-mt-24 text-[2rem] sm:text-[2.5rem]">
        {title}
      </h2>
      {children && <div className="mt-4 text-[1.05rem] text-ink-soft">{children}</div>}
    </div>
  );
}

function Hero() {
  const ot = report.findings.find((f) => f.id === "ot-rate");
  const meal = report.findings.find((f) => f.id === "meal");
  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-5 pt-14 pb-20 md:grid-cols-[1fr_1.05fr] md:items-center md:pt-20 md:pb-24">
      <div>
        <p className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1 text-sm">
          <Spark className="size-4 text-ai" /> AI that works for the worker, not the employer
        </p>
        <h1 className="mt-5 text-[2.7rem] sm:text-[3.5rem] md:text-[3.8rem]">Every hour worked. Every dollar paid.</h1>
        <p className="mt-6 max-w-[36rem] text-[1.12rem] text-ink-soft">
          Snap your paystub. Paycheck Guard&apos;s AI reads every line, checks it against your own record of the hours you
          worked and against California and city wage law, then shows what may be missing, with the shift, the rule and the
          math. Then it writes the note to get it back.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <ButtonLink href="/check">Check my paycheck</ButtonLink>
          <ButtonLink href="/example" variant="secondary">
            See an example dashboard
          </ButtonLink>
        </div>
        <p className="mt-4 text-sm text-ink-soft">Free for workers. No account. Your entries stay in your browser.</p>
      </div>

      <figure className="relative" aria-label="Example: the AI reads a paystub, finds overtime paid at the wrong rate, and adds up what may be missing">
        <div className="relative overflow-hidden rounded-xl">
          <PaystubDoc stub={SAMPLE_STUB} regularRate={report.regularRate} compact animate />
          <span className="scan-line" aria-hidden />
        </div>
        <div className="hero-rise-late relative -mt-10 ml-auto w-[88%] rounded-2xl border border-line bg-card p-5 shadow-[0_24px_50px_-24px_rgb(16_35_28/0.5)]">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-ink-soft">Paid {dayLabel(report.payDate)}</p>
            <AiChip>Read by AI, checked by rules</AiChip>
          </div>
          <p className="mt-2 font-display text-[1.15rem] font-semibold">Possible underpayment</p>
          <p className="font-display text-[2.6rem] leading-none font-bold">
            <span className="found-mark">{money(report.total)}</span>
          </p>
          <ul className="mt-3 space-y-1 text-sm">
            {meal && (
              <li className="flex justify-between gap-3">
                <span>{meal.title}</span>
                <span className="font-mono">{money(meal.amount)}</span>
              </li>
            )}
            {ot && (
              <li className="flex justify-between gap-3">
                <span>Overtime at the regular rate</span>
                <span className="font-mono">{money(ot.amount)}</span>
              </li>
            )}
            <li className="flex justify-between gap-3 text-ink-soft">
              <span>Rest break, clock-in rounding</span>
              <span className="font-mono">
                {money(report.findings.filter((f) => f.id === "rest" || f.id === "hours-gap").reduce((n, f) => n + f.amount, 0))}
              </span>
            </li>
          </ul>
        </div>
      </figure>
    </section>
  );
}

function Stats() {
  const stats = [
    { n: "46%", label: "of hourly service workers at large California employers had a wage violation in the past year", src: "Harvard Shift Project, 2024" },
    { n: "2%", label: "of those who complained went to a state regulator. Most never complain at all", src: "Harvard Shift Project, 2024" },
    { n: "$52.5B", label: "lost to wage theft by low-wage US workers in 2025, by EPI's estimate. Nearly $1B was recovered", src: "Economic Policy Institute, 2026" },
  ];
  return (
    <section aria-label="The problem in numbers" className="border-y border-line bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 md:grid-cols-3 md:gap-10">
        {stats.map((s) => (
          <div key={s.n}>
            <p className="font-display text-[2.6rem] leading-none font-bold">{s.n}</p>
            <p className="mt-2">{s.label}.</p>
            <p className="mt-1 text-xs text-ink-soft">{s.src}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const STEPS = [
  { title: "Pin your workplace", body: "Find your store or restaurant on the map. Its address picks the minimum wage and local rules, and sets where the app reminds you to clock in.", ai: false },
  { title: "Add your position", body: "Your job, rate and workweek. You see right away what the law gives you there: overtime rate, break pay, the next minimum-wage raise.", ai: false },
  { title: "Connect payroll or snap a paystub", body: "Connect ADP, Paychex or Workday once and every paystub arrives by itself. Or take a photo and Claude reads every line.", ai: true },
  { title: "Keep your own hours", body: "One tap when you arrive and leave, a reminder when your phone sees you at work, and one question about breaks.", ai: false },
  { title: "Rules check, AI explains", body: "Plain code applies state and city law. Claude explains what may be missing, in English or Spanish, and drafts the note you send yourself.", ai: true },
];

function HowSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <SectionHeading id="how" kicker="How it works" title="Payday takes about a minute">
        <p>Set up once in five minutes. After that, each paycheck gets checked the day it lands.</p>
      </SectionHeading>
      <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
        {STEPS.map((s, i) => (
          <li key={s.title} className="border-t-2 border-ink pt-5">
            <span className="flex items-center gap-2">
              <span className="font-display text-[1.6rem] font-bold text-ink-soft">{i + 1}</span>
              {s.ai ? <AiChip /> : <span className="rounded-full bg-line-soft px-2 py-0.5 text-xs font-semibold text-ink-soft">Rules and your record</span>}
            </span>
            <h3 className="mt-2 text-[1.35rem]">{s.title}</h3>
            <p className="mt-2 text-ink-soft">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const AI_JOBS = [
  {
    title: "Reads any paystub",
    body: "ADP, Paychex, a small restaurant's handwritten-looking PDF. Claude pulls out hours, rates, overtime, premiums and deductions, then code checks the arithmetic so a misread number never gets through.",
    sample: "Overtime · 2.50 h · $18.50 → read, and flagged: should be $27.75",
  },
  {
    title: "Reads your schedule and timecard",
    body: "A screenshot from When I Work, Homebase, Deputy or 7shifts becomes clock-in, meal and clock-out times you can confirm, so your record starts full on day one.",
    sample: "Thu 12/3 · in 10:57 · lunch 4:05–4:35 · out 7:15 · 1 break",
  },
  {
    title: "Explains it like a friend would",
    body: "Each finding in plain words, in English or Spanish, with the rule behind it. Ask follow-up questions: \"Can I get in trouble for asking?\" gets a real answer about California's retaliation protections.",
    sample: "“Your lunch started after your 5th hour on 3 days. California owes 1 extra hour of pay each time.”",
  },
  {
    title: "Writes the note to get paid",
    body: "A short, polite message to payroll listing each item, the dates and the amount, in a friendly or firmer tone. You edit it and send it yourself. Most mistakes get fixed right there.",
    sample: "“Hi, I think a few things may have been missed on my paycheck for Nov 23–Dec 6…”",
  },
  {
    title: "Spots patterns for worker groups",
    body: "For worker centers and unions: anonymous, opt-in totals across members at one employer, summarized into the patterns worth acting on together.",
    sample: "“Daily overtime at the Melrose location is paid at the regular rate: a payroll setting, not one manager.”",
  },
];

function AiSection() {
  return (
    <section className="bg-ink text-white">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-24">
        <div className="grid gap-10 md:grid-cols-[1fr_1fr] md:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-mark uppercase">
              <Spark /> The AI
            </p>
            <h2 id="ai" className="mt-2 scroll-mt-24 text-[2.1rem] sm:text-[2.7rem]">
              Five AI jobs, one rule: the AI never decides the law.
            </h2>
          </div>
          <p className="text-[1.05rem] text-white/75">
            Payroll software already uses AI to protect employers. We point it the other way. Claude does the reading and the
            writing that used to need a paralegal. Every dollar figure comes from a rule engine you can check line by line,
            with the citation, so the AI can&apos;t make up a number.
          </p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {AI_JOBS.map((j, i) => (
            <article key={j.title} className={`flex flex-col rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/10 ${i === 0 ? "lg:row-span-1" : ""}`}>
              <h3 className="text-[1.35rem]">{j.title}</h3>
              <p className="mt-2 flex-1 text-white/75">{j.body}</p>
              <p className="mt-5 rounded-lg bg-black/25 px-3 py-2 font-mono text-[0.8rem] leading-snug text-mark">{j.sample}</p>
            </article>
          ))}
          <article className="flex flex-col justify-between rounded-2xl bg-mark p-6 text-ink">
            <div>
              <h3 className="text-[1.35rem]">Cheap enough to be free</h3>
              <p className="mt-2">
                Reading a paystub with AI costs around a tenth of a cent to a few cents. A legacy document parser charges about
                30 cents. That is what lets us check every paycheck for free.
              </p>
            </div>
            <a href="/pitch#why-now" className="mt-5 font-semibold underline underline-offset-4">
              Why now, in the pitch
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}

function ReportSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="grid gap-12 md:grid-cols-[1fr_1.15fr] md:items-center">
        <SectionHeading kicker="The payday report" title="Every line links to the shift, the rule and the math">
          <p>
            No black box. Each possible underpayment says how sure it is: clear from the paystub, presumed under California
            law, based on your answers, or waiting on a court case. What was right gets listed too.
          </p>
          <div className="mt-6">
            <ButtonLink href="/example" variant="secondary">
              Open Maria&apos;s full report
            </ButtonLink>
          </div>
        </SectionHeading>
        <div className="rounded-2xl border border-line bg-card p-6 shadow-[0_18px_40px_-28px_rgb(16_35_28/0.45)]">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-semibold">Maria · paid {dayLabel(report.payDate)}</p>
            <p className="font-mono text-lg font-semibold">{money(report.total)}</p>
          </div>
          <ul className="mt-4 divide-y divide-line-soft border-t border-line">
            {report.findings.map((f) => (
              <li key={f.id} className="flex items-start justify-between gap-4 py-3">
                <span>
                  <span className="block font-semibold">{f.title}</span>
                  <span className="block font-mono text-xs text-ink-soft">
                    {f.ruleId} · {f.rule.cite.split(";")[0]}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-sm">{f.amount ? money(f.amount) : "—"}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-ink-soft">
            Since July: <span className="font-semibold text-ink">{moneyShort(sinceJuly)}</span> across 12 paydays. The running
            total is where the real money is.
          </p>
        </div>
      </div>
    </section>
  );
}

const RULES_TABLE = [
  ["Minimum wage", "Every hour at the highest of state, city or industry rate", "State $16.90, $17.40 from Jan 1. LA $18.42, SF $19.61, San Jose $18.45"],
  ["Daily overtime", "1.5× after 8 hours a day or 40 a week, 2× after 12, 7th-day rule", "California counts by the day, not just the week"],
  ["Overtime rate", "Overtime on the regular rate, including bonuses and differentials", "Alvarado formula for flat bonuses"],
  ["Meal breaks", "30 minutes, starting before the end of the 5th hour; second before the 10th", "1 hour of pay per day when missed"],
  ["Rest breaks", "10 minutes per 4 hours or major fraction", "1 hour of pay per day when missed"],
  ["Hours and rounding", "Your log against hours paid, minute by minute", "Rounding case pending at the California Supreme Court"],
  ["Paystub contents", "The 9 items California requires, plus sick leave balance", "Penalties up to $4,000 if items are knowingly left out"],
];

function RulesSection() {
  return (
    <section className="border-y border-line bg-card">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <SectionHeading kicker="The rules" title="California and city law, kept current">
          <p>
            Version 1 covers non-exempt restaurant and retail workers in California, with 14 local minimum wages. Rates update
            on January 1 and July 1 automatically, so a raise the law gave you doesn&apos;t quietly get skipped.
          </p>
        </SectionHeading>
        <div className="mt-10 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[760px] text-left text-[0.95rem]">
            <thead className="border-b border-line bg-paper">
              <tr>
                <th className="p-4 font-semibold">Rule</th>
                <th className="p-4 font-semibold">What gets checked</th>
                <th className="p-4 font-semibold">Good to know</th>
              </tr>
            </thead>
            <tbody>
              {RULES_TABLE.map(([r, what, note]) => (
                <tr key={r} className="border-b border-line-soft last:border-b-0">
                  <th scope="row" className="p-4 font-semibold">
                    {r}
                  </th>
                  <td className="p-4 text-ink-soft">{what}</td>
                  <td className="p-4 text-ink-soft">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-ink-soft">
          Coming next: reporting-time pay, split shifts, final pay timing, and the Los Angeles and San Francisco fair-scheduling
          ordinances.
        </p>
      </div>
    </section>
  );
}

function RecordSection() {
  const points = [
    { title: "One tap, or a reminder", body: "Tap in and out yourself. In the phone app, a reminder pops up when you arrive at work, if you turn location on. It's optional." },
    { title: "The question no timecard asks", body: "Rest breaks are the most common violation in California and almost never punched. A 5-second question after each shift becomes your record." },
    { title: "Evidence that holds up", body: "Each entry is timestamped and sealed to the one before it. Edits are added, never overwritten. The employer can't see or change it." },
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="grid gap-12 md:grid-cols-[1fr_1fr] md:items-center">
        <div>
          <SectionHeading kicker="Your record" title="The paystub shows what they paid. Your log shows what you worked." />
          <ul className="mt-8 space-y-6">
            {points.map((p) => (
              <li key={p.title} className="border-l-2 border-mark pl-4">
                <h3 className="font-sans text-[1.05rem] font-semibold">{p.title}</h3>
                <p className="mt-1 text-ink-soft">{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
        <figure className="mx-auto w-full max-w-sm rounded-[2rem] border-8 border-ink bg-paper p-5 shadow-2xl" aria-label="Example: the phone app asks about rest breaks after a shift">
          <p className="text-center text-xs text-ink-soft">7:16 pm · Thu, Dec 3</p>
          <div className="mt-4 rounded-2xl bg-card p-4 shadow-sm">
            <p className="text-sm font-semibold">Clocked out at 7:15 pm</p>
            <p className="text-sm text-ink-soft">7h 48m worked · lunch 4:05–4:35 pm</p>
          </div>
          <div className="mt-3 rounded-2xl bg-card p-4 shadow-sm">
            <p className="font-semibold">How many 10-minute breaks did you get today?</p>
            <p className="mt-1 text-sm text-ink-soft">You were owed 2.</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[0, 1, 2].map((n) => (
                <span key={n} className={`rounded-lg py-2 text-center font-mono font-semibold ${n === 1 ? "bg-ink text-white" : "border border-line"}`}>
                  {n}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-3 rounded-2xl bg-presumed-bg p-4 text-sm">
            <p className="font-semibold text-presumed">Lunch started after your 5th hour</p>
            <p className="text-ink-soft">Noted for payday. California owes 1 extra hour of pay for this.</p>
          </div>
        </figure>
      </div>
    </section>
  );
}

function PlanSection() {
  const steps = [
    { title: "A friendly note", body: "Drafted by AI, sent by you. Most mistakes end here, fixed on the next paycheck." },
    { title: "Ask for the records", body: "Payroll records and personnel file requests, written for you, if nothing changes." },
    { title: "Free help, together", body: "A handoff to a worker center or legal aid, with your evidence packet ready. Stronger if coworkers join." },
    { title: "The official route", body: "Your hours, paystubs and the rules exported for a state wage claim, with honest timelines." },
  ];
  return (
    <section className="border-y border-line bg-card">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <SectionHeading kicker="What happens next" title="A plan, not just an alert">
          <p>You decide at every step. Paycheck Guard never contacts your employer.</p>
        </SectionHeading>
        <ol className="mt-12 grid gap-6 md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className={`rounded-2xl p-6 ${i === 0 ? "bg-ink text-white" : "bg-paper"}`}>
              <p className={`font-mono text-sm ${i === 0 ? "text-mark" : "text-ink-soft"}`}>Step {i + 1}</p>
              <h3 className="mt-1 text-[1.3rem]">{s.title}</h3>
              <p className={`mt-2 ${i === 0 ? "text-white/75" : "text-ink-soft"}`}>{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function GroupSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="grid gap-12 md:grid-cols-[1fr_1.1fr] md:items-center">
        <SectionHeading kicker="For worker centers and unions" title="One worker's $100 is a note. Fourteen workers' pattern is a case.">
          <p>
            Missed breaks are worth little one worker at a time and a lot as a pattern. Worker centers and unions license a
            dashboard that enrolls members, documents cases and shows, anonymously, which practices repeat at which employers.
          </p>
          <div className="mt-6">
            <ButtonLink href="/example" variant="secondary">
              See the worker center view
            </ButtonLink>
          </div>
        </SectionHeading>
        <div className="rounded-2xl border border-line bg-card p-6">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-semibold">
              {SAMPLE_GROUP.employer} · {SAMPLE_GROUP.members} members
            </p>
            <p className="font-mono">{moneyShort(SAMPLE_GROUP.totalGap)}</p>
          </div>
          <ul className="mt-4 space-y-3">
            {SAMPLE_GROUP.patterns.map((p) => (
              <li key={p.label}>
                <div className="flex justify-between gap-3 text-sm">
                  <span className="font-semibold">{p.label}</span>
                  <span className="font-mono text-ink-soft">
                    {p.members} of {SAMPLE_GROUP.members}
                  </span>
                </div>
                <div className="mt-1 h-2.5 rounded-r-[4px] bg-line-soft">
                  <div className="h-2.5 rounded-r-[4px] bg-bar-strong" style={{ width: `${(p.members / SAMPLE_GROUP.members) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 rounded-lg bg-ai-bg/60 p-3 text-sm">
            <span className="mr-1 inline-flex align-middle">
              <AiChip>Pattern finder</AiChip>
            </span>{" "}
            Daily overtime at the Melrose location is paid at the regular rate, which points to a payroll setting rather than one
            manager&apos;s mistake.
          </p>
        </div>
      </div>
    </section>
  );
}

const ROADMAP = [
  { group: "Capture", items: ["Phone app with arrival reminders (iOS and Android)", "Payroll connections for Plus users", "Schedule calendar feeds from 7shifts, When I Work, Deputy"] },
  { group: "Rules", items: ["LA and SF fair-scheduling pay", "Reporting-time and split-shift pay", "New York and Washington next"] },
  { group: "AI", items: ["Voice: ask questions out loud, in 10+ languages", "Evidence packet narrator for hearings", "Coworker invite with privacy-safe pattern matching"] },
];

function RoadmapSection() {
  return (
    <section className="border-y border-line bg-card">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <SectionHeading kicker="Coming next" title="What we build after this release">
          <p>Plans can change as we learn what helps workers most. Nothing here is in the product yet.</p>
        </SectionHeading>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {ROADMAP.map((g) => (
            <div key={g.group}>
              <h3 className="border-b border-dashed border-ink-soft pb-2 text-[1.3rem] text-ink-soft">{g.group}</h3>
              <ul className="mt-4 space-y-3">
                {g.items.map((i) => (
                  <li key={i} className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{i}</span>
                    <span className="rounded-full border border-dashed border-ink-soft px-2 py-0.5 text-xs font-semibold text-ink-soft">Planned</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TrustSection() {
  const points = [
    "Private by default. Your log is yours: your employer can't see it, and it's never sold or shared. Location is optional and only used near your workplace.",
    "The AI reads and writes; it never decides what the law says. Every number comes from rules you can check, with the citation.",
    "Results are possible underpayments for you to check, not a promise. Information, not legal advice, with free legal help one tap away.",
    "You send everything yourself. The app never contacts your employer, and asking about your pay is protected by California law.",
    "Full Social Security and bank numbers are blanked out when a paystub is read. Nothing about immigration status is ever asked.",
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="grid gap-10 rounded-2xl border border-line bg-card p-8 md:grid-cols-[1fr_1.4fr] md:p-12">
        <h2 className="text-[2rem] sm:text-[2.3rem]">On your side, and careful about it</h2>
        <ul className="space-y-4">
          {points.map((p) => (
            <li key={p} className="flex gap-3 text-ink-soft">
              <svg aria-hidden viewBox="0 0 20 20" className="mt-1 size-4 shrink-0 text-ok" fill="currentColor">
                <path d="M7.6 13.6 4 10l-1.4 1.4 5 5L17.4 6.6 16 5.2z" />
              </svg>
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ClosingSection() {
  return (
    <section className="bg-ink text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-16 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <h2 className="text-[2.2rem] sm:text-[2.6rem]">Check your last paycheck.</h2>
          <p className="mt-3 text-white/75">It takes about two minutes. Use the sample paystub if you&apos;d like to look around first.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/check" variant="light">
            Check my paycheck
          </ButtonLink>
          <ButtonLink href="/pitch" variant="outlineLight">
            Read the investor pitch
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
