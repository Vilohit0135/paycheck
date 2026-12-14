// Server-only: every Claude call, each with a demo fallback so the POC always works.
// The rule: AI reads documents and writes words. The rule engine (lib/rules.ts) decides every number.
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import * as z from "zod/v4";
import { money, shortDate } from "./format";
import { CONFIDENCE_LABEL } from "./rules";
import { SAMPLE_JOBS } from "./sample";
import type { AiSource, Language, Paystub, Report, Shift } from "./types";

const MODEL = "claude-opus-5-5";

/** Claude is used when credentials are configured; otherwise every feature runs in demo mode. */
export function claudeConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.PAYCHECK_USE_CLAUDE === "1");
}

let client: Anthropic | null = null;
function getClient() {
  client ??= new Anthropic();
  return client;
}

const GUARDRAILS = `Rules you always follow:
- You help an hourly worker in California check their own paycheck. Be warm, plain-spoken and on their side, and keep everything factual and calm, never hostile toward the employer.
- You give information, not legal advice. Say "possible", "looks like" or "may be owed", never "you are owed" as a certainty. For large amounts, patterns affecting coworkers, or anything about being fired or punished, suggest a free worker center or legal aid, and mention that wage-and-hour lawyers usually charge nothing up front.
- Every number, rate, date and dollar amount must come from the data you are given. Never invent or recalculate one.
- Never suggest secretly recording audio, taking company documents, or contacting the employer for the worker. The worker decides and acts.
- Write at about an 8th-grade reading level. Short sentences. No legal jargon unless you explain it.`;

async function structured<T>(
  schema: z.ZodType<T>,
  system: string,
  content: Anthropic.Beta.BetaContentBlockParam[] | string,
  effort: "low" | "medium" | "high" = "medium",
): Promise<T> {
  const res = await getClient().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system,
    messages: [{ role: "user", content }],
    output_config: { format: betaZodOutputFormat(schema), effort },
  });
  if (res.stop_reason === "refusal") throw new Error("Claude declined this request.");
  if (res.stop_reason === "max_tokens") throw new Error("The answer was cut off.");
  if (!res.parsed_output) throw new Error("Claude's answer could not be read.");
  return res.parsed_output as T;
}

type Upload = { text?: string; fileBase64?: string; mediaType?: string };

function uploadBlocks(input: Upload): Anthropic.Beta.BetaContentBlockParam[] {
  const blocks: Anthropic.Beta.BetaContentBlockParam[] = [];
  if (input.fileBase64 && input.mediaType === "application/pdf") {
    blocks.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: input.fileBase64 } });
  } else if (input.fileBase64) {
    const media = (["image/png", "image/jpeg", "image/gif", "image/webp"] as const).find((m) => m === input.mediaType) ?? "image/jpeg";
    blocks.push({ type: "image", source: { type: "base64", media_type: media, data: input.fileBase64 } });
  }
  return blocks;
}

const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/* ---------- 1. Paystub reader ---------- */

const PaystubSchema = z.object({
  employer: z.string(),
  employerAddress: z.string().nullable().describe("Null if the paystub doesn't show the employer's address"),
  employee: z.string(),
  employeeId: z.string().nullable().describe("Employee ID or masked SSN as printed, or null if absent"),
  periodStart: z.string().describe("YYYY-MM-DD"),
  periodEnd: z.string().describe("YYYY-MM-DD"),
  payDate: z.string().describe("YYYY-MM-DD"),
  baseRate: z.number().nullable().describe("The base hourly rate, or null if not shown"),
  earnings: z.array(
    z.object({
      label: z.string().describe("The line's label as printed"),
      kind: z
        .enum(["regular", "overtime", "doubletime", "meal_premium", "rest_premium", "bonus", "differential", "tips", "sick", "other"])
        .describe("meal_premium / rest_premium for meal or rest break premiums; differential for shift differentials; bonus for non-discretionary bonuses"),
      hours: z.number().nullable(),
      rate: z.number().nullable(),
      amount: z.number().describe("Current-period amount, never year-to-date"),
    }),
  ),
  gross: z.number().describe("Current-period gross"),
  deductions: z.array(z.object({ label: z.string(), amount: z.number() })).describe("Current-period deductions only"),
  net: z.number(),
  sickBalanceHours: z.number().nullable().describe("Paid sick leave hours available, or null if not shown"),
  unclear: z.array(z.string()).describe("Fields you couldn't read with confidence, in plain words. Empty if none."),
});

export type PaystubResult = { stub: Paystub; unclear: string[]; source: AiSource; notice?: string };

export async function readPaystub(input: Upload, forceDemo = false): Promise<PaystubResult> {
  if (forceDemo || !claudeConfigured()) {
    const job = input.text ? SAMPLE_JOBS.find((j) => squash(j.stubText) === squash(input.text!)) : undefined;
    if (job) return { stub: job.stub, unclear: [], source: "demo", notice: "Demo mode: the sample paystub was read from a saved result." };
    throw new Error("Reading your own paystub needs Claude, which isn't set up on this server. Use the sample paystub to try the flow.");
  }
  const system = `${GUARDRAILS}

Your job: read one paystub (a photo, a PDF or pasted text) and return every field exactly as printed. Rules:
- Current-period figures only. Ignore year-to-date columns.
- Keep each earnings line separate. Classify meal or rest break premiums ("meal premium", "missed meal", "break penalty", "rest premium") with their own kinds.
- If the paystub doesn't show something, return null for it. Never guess. List anything hard to read in "unclear".
- Dates as YYYY-MM-DD.
- If you see a full Social Security number or a bank account number, do not repeat it: return only the last 4 digits.`;
  const content = [...uploadBlocks(input), { type: "text" as const, text: input.text ? `The paystub:\n\n${input.text}` : "The paystub is attached." }];
  const out = await structured(PaystubSchema, system, content, "medium");
  const { unclear, ...stub } = out;
  return { stub, unclear, source: "claude" };
}

/* ---------- 2. Timecard and schedule reader ---------- */

const TimecardSchema = z.object({
  shifts: z.array(
    z.object({
      date: z.string().describe("YYYY-MM-DD"),
      start: z.string().describe("Clock-in, HH:MM 24-hour"),
      end: z.string().describe("Clock-out, HH:MM 24-hour"),
      meals: z.array(z.object({ start: z.string(), end: z.string() })).describe("Meal breaks, HH:MM 24-hour"),
      restBreaks: z.number().nullable().describe("Number of 10-minute rest breaks if shown, else null"),
      mealWaived: z.boolean().describe("True only if the record says the meal was waived"),
    }),
  ),
  unclear: z.array(z.string()),
});

export type TimecardResult = { shifts: Shift[]; unclear: string[]; source: AiSource; notice?: string };

export async function readTimecard(input: Upload & { yearHint?: string }, forceDemo = false): Promise<TimecardResult> {
  if (forceDemo || !claudeConfigured()) {
    const job = input.text ? SAMPLE_JOBS.find((j) => squash(j.timecardText) === squash(input.text!)) : undefined;
    if (job) {
      return {
        shifts: job.shifts.map((s) => ({ ...s, source: "screenshot" as const })),
        unclear: job.shifts.filter((s) => s.restBreaks == null).map(() => "Saturday, Dec 5: rest breaks shown as \"?\""),
        source: "demo",
        notice: "Demo mode: the sample timecard was read from a saved result.",
      };
    }
    throw new Error("Reading your own timecard needs Claude, which isn't set up on this server. Use the sample, or type your shifts in.");
  }
  const system = `${GUARDRAILS}

Your job: read a worker's timecard, schedule-app screenshot or their own notes, and return one entry per shift worked. Use clock-in and clock-out times, not scheduled times, when both are shown. Times as HH:MM, 24-hour. If the year isn't shown, assume ${input.yearHint ?? "the current year"}. Skip days off. List anything you had to guess in "unclear".`;
  const content = [...uploadBlocks(input), { type: "text" as const, text: input.text ? `The record:\n\n${input.text}` : "The record is attached." }];
  const out = await structured(TimecardSchema, system, content, "medium");
  return {
    shifts: out.shifts.map((s, i) => ({ id: `t${i + 1}`, ...s, source: "screenshot" as const })),
    unclear: out.unclear,
    source: "claude",
  };
}

/* ---------- report context shared by the writing features ---------- */

function reportFacts(report: Report, name?: string) {
  return JSON.stringify(
    {
      worker: name ?? null,
      payPeriod: `${report.periodStart} to ${report.periodEnd}`,
      payDate: report.payDate,
      hoursInWorkersLog: Number(report.hoursLogged.toFixed(2)),
      hoursPaid: report.hoursPaid,
      regularRate: report.regularRate,
      possibleTotal: report.total,
      findings: report.findings.map((f) => ({
        id: f.id,
        title: f.title,
        amount: f.amount,
        howSure: CONFIDENCE_LABEL[f.confidence],
        detail: f.detail,
        math: f.math,
        rule: `${f.rule.name} (${f.rule.cite})`,
        dates: report.shifts.filter((s) => f.shiftIds.includes(s.shiftId)).map((s) => s.date),
      })),
      correct: report.checks.map((c) => c.note),
      restBreakQuestionsUnanswered: report.unansweredRest.length,
    },
    null,
    2,
  );
}

const langLine = (language: Language) =>
  language === "es" ? "Write everything in clear, friendly Latin American Spanish." : "Write in plain English.";

/* ---------- 3. Plain-language explanation ---------- */

const ExplainSchema = z.object({
  headline: z.string().describe("One sentence with the possible total, in plain words"),
  summary: z.string().describe("Two or three sentences: what's going on with this paycheck"),
  items: z.array(z.object({ findingId: z.string(), plain: z.string().describe("Two sentences max, what happened and why it matters") })),
  nextStep: z.string().describe("The single best next step, one sentence"),
});

export type Explanation = z.infer<typeof ExplainSchema> & { source: AiSource };

export async function explainReport(input: { report: Report; language: Language; name?: string }, forceDemo = false): Promise<Explanation> {
  if (forceDemo || !claudeConfigured()) return { ...demoExplain(input.report, input.language), source: "demo" };
  const out = await structured(
    ExplainSchema,
    `${GUARDRAILS}\n\nExplain a paycheck check to the worker. Explain "presumed under California law" (the employer can still show it wasn't their fault) and "depends on a pending court case" when they appear. ${langLine(input.language)}`,
    `The check (all numbers are final; use them as given):\n${reportFacts(input.report, input.name)}`,
    "low",
  );
  return { ...out, source: "claude" };
}

function demoExplain(report: Report, language: Language): Omit<Explanation, "source"> {
  const paid = report.findings.filter((f) => f.amount > 0);
  if (language === "es") {
    return {
      headline: paid.length
        ? `Parece que faltan unos ${money(report.total)} en este cheque.`
        : "Este cheque parece estar correcto.",
      summary: paid.length
        ? `Revisamos ${paid.length} posibles problemas comparando tu registro de horas con tu talón de pago y la ley de California. Cada uno tiene la regla y el cálculo para que puedas revisarlo.`
        : "Tu registro de horas y tu talón de pago coinciden con las reglas que revisamos.",
      items: report.findings.map((f) => ({ findingId: f.id, plain: `${f.title}. ${f.math}.` })),
      nextStep: paid.length
        ? "Lo más fácil primero: envía una nota amable a nómina pidiendo que lo revisen en el próximo pago."
        : "Sigue registrando tus horas y descansos cada día.",
    };
  }
  return {
    headline: paid.length ? `It looks like about ${money(report.total)} may be missing from this paycheck.` : "This paycheck looks right.",
    summary: paid.length
      ? `We compared your own hour log with your paystub and California law and found ${paid.length} possible problem${paid.length === 1 ? "" : "s"}. Each one shows the rule and the math, so you can check it yourself.`
      : "Your hour log and paystub match every rule we checked.",
    items: report.findings.map((f) => ({ findingId: f.id, plain: f.detail })),
    nextStep: paid.length
      ? "Start with the easy route: send payroll a friendly note asking them to check it on your next paycheck."
      : "Keep logging your hours and breaks each day.",
  };
}

/* ---------- 4. Correction note ---------- */

const NoteSchema = z.object({ subject: z.string(), body: z.string() });
export type Note = z.infer<typeof NoteSchema> & { source: AiSource };

export async function draftNote(
  input: { report: Report; language: Language; tone: "friendly" | "firm"; recipient: string; name: string; findingIds: string[] },
  forceDemo = false,
): Promise<Note> {
  const report = { ...input.report, findings: input.report.findings.filter((f) => input.findingIds.includes(f.id) && f.amount > 0) };
  if (forceDemo || !claudeConfigured()) return { ...demoNote(report, input), source: "demo" };
  const tone =
    input.tone === "friendly"
      ? "Friendly and assume an honest mistake. Ask them to check and fix it on the next paycheck."
      : "Polite but firm. State the items clearly, ask for a correction on the next paycheck and a written reply within a week. Mention, once and neutrally, that California requires these payments.";
  const out = await structured(
    NoteSchema,
    `${GUARDRAILS}\n\nWrite a short note the worker will send themselves to ${input.recipient || "payroll"} about possible pay mistakes. ${tone} List each item with its dates and the amount as "about $X". Don't mention lawyers, claims or this app. Don't accuse anyone. Under 170 words. Sign with the worker's first name: ${input.name.split(" ")[0]}. ${langLine(input.language)}`,
    `The items to raise (numbers are final):\n${reportFacts(report, input.name)}`,
    "low",
  );
  return { ...out, source: "claude" };
}

function demoNote(report: Report, input: { language: Language; recipient: string; name: string; tone: "friendly" | "firm" }) {
  const first = input.name.split(" ")[0];
  const period = `${shortDate(report.periodStart)}–${shortDate(report.periodEnd)}`;
  const dates = (ids: string[]) =>
    report.shifts
      .filter((s) => ids.includes(s.shiftId))
      .map((s) => shortDate(s.date))
      .join(", ");
  const lines = report.findings.map((f) => `- ${f.title}${f.shiftIds.length && f.shiftIds.length < 6 ? ` (${dates(f.shiftIds)})` : ""}: about ${money(f.amount)}`);
  const total = money(report.findings.reduce((n, f) => n + f.amount, 0));
  if (input.language === "es") {
    return {
      subject: `Pregunta sobre mi pago del ${period}`,
      body: `Hola ${input.recipient || "equipo de nómina"},\n\nCreo que pueden faltar algunas cosas en mi cheque del ${period}:\n\n${lines.join("\n")}\n\nEn total, unos ${total}. ¿Podrían revisarlo y corregirlo en mi próximo pago?\n\nGracias,\n${first}`,
    };
  }
  const ask =
    input.tone === "friendly"
      ? "Could you take a look and correct it on my next paycheck? Happy to share my notes if that helps."
      : "California requires these payments, so please correct them on my next paycheck and let me know in writing within a week. I've kept a record of my hours and breaks.";
  return {
    subject: `Question about my pay for ${period}`,
    body: `Hi ${input.recipient || "Payroll"},\n\nI think a few things may have been missed on my paycheck for ${period}:\n\n${lines.join("\n")}\n\nThat's about ${total} in total. ${ask}\n\nThanks,\n${first}`,
  };
}

/* ---------- 5. Ask about your paycheck ---------- */

const AskSchema = z.object({
  answer: z.string().describe("Under 120 words, plain and specific to this worker's check"),
  ruleIds: z.array(z.string()).describe("Rule IDs from the findings that the answer relies on, if any"),
  seeHelp: z.boolean().describe("True if a worker center, legal aid or a lawyer should look at this"),
});
export type Answer = z.infer<typeof AskSchema> & { source: AiSource };

const LEGAL_BACKGROUND = `Background you may use (California):
- Claim deadlines: 3 years from each payday for unpaid wages and break premiums; up to 4 years for restitution under the Unfair Competition Law; 1 year for some penalties.
- Retaliation: Labor Code 98.6 and 1102.5 make it illegal to punish a worker for asking about pay. Since 2024 (SB 497), punishment within 90 days of raising a wage issue is presumed to be retaliation. Immigration-related threats are separately illegal (Labor Code 244 and 1019).
- Records: a worker can ask for their payroll records (Labor Code 226(b)) and personnel file (Labor Code 1198.5).
- State claims go to the Labor Commissioner (DLSE). They are free but slow: a 2024 state audit found a median of about 854 days to a decision.
- Worker centers and legal aid help for free. Wage-and-hour lawyers usually work on contingency, so the worker pays nothing up front.`;

export async function askPaycheck(input: { question: string; report: Report; language: Language }, forceDemo = false): Promise<Answer> {
  if (forceDemo || !claudeConfigured()) return { ...demoAsk(input.question, input.report, input.language), source: "demo" };
  const out = await structured(
    AskSchema,
    `${GUARDRAILS}\n\nAnswer the worker's question about their paycheck check. Use the check and the background below; if the answer isn't there, say what you don't know. ${langLine(input.language)}\n\n${LEGAL_BACKGROUND}`,
    `The check:\n${reportFacts(input.report)}\n\nThe worker asks: ${input.question}`,
    "low",
  );
  return { ...out, source: "claude" };
}

function demoAsk(question: string, report: Report, language: Language): Omit<Answer, "source"> {
  const q = question.toLowerCase();
  const find = (id: string) => report.findings.find((f) => f.id === id);
  const es = language === "es";
  const say = (en: string, esText: string, ruleIds: string[] = [], seeHelp = false) => ({
    answer: (es ? esText : en) + (es ? "\n\n(Modo demo: respuesta guardada.)" : "\n\n(Demo mode: a saved answer.)"),
    ruleIds,
    seeHelp,
  });
  if (/fire|retaliat|punish|cut my hours|despid|represal/.test(q)) {
    return say(
      "It's illegal for an employer to punish you for asking about your pay. Since 2024, if you're fired, demoted or have hours cut within 90 days of raising a wage issue, California presumes it was retaliation. Keep a dated note of when you raised it. If anything like that happens, talk to a worker center or legal aid right away.",
      "Es ilegal que te castiguen por preguntar sobre tu pago. Desde 2024, si te despiden o te quitan horas dentro de 90 días después de reclamar, California presume que fue una represalia. Guarda una nota con la fecha en que lo pediste.",
      [],
      true,
    );
  }
  if (/overtime|tiempo extra|horas extra/.test(q)) {
    const f = find("ot-rate") ?? find("ot-hours");
    return say(
      f
        ? `${f.detail} ${f.math}. California counts overtime after 8 hours in a single day, not just after 40 in a week.`
        : "Your overtime looks right this period. California counts overtime after 8 hours in a day as well as after 40 in a week.",
      "En California, el tiempo extra cuenta después de 8 horas en un día, no solo después de 40 a la semana, y se paga a 1.5 veces tu tarifa regular.",
      f ? [f.ruleId] : [],
    );
  }
  if (/meal|lunch|comida|almuerzo/.test(q)) {
    const f = find("meal");
    return say(
      f
        ? `${f.title}. Your meal has to start before the end of your 5th hour of work. If it starts later, your employer owes 1 extra hour of pay at your regular rate, once per day. ${f.math}.`
        : "Your meal breaks look fine this period.",
      "Tu comida debe empezar antes de terminar tu quinta hora de trabajo. Si empieza más tarde, te deben 1 hora extra de pago por día.",
      f ? [f.ruleId] : [],
    );
  }
  if (/round|minute|minuto|redonde/.test(q)) {
    const f = find("hours-gap");
    return say(
      f
        ? `${f.detail} It's worth tracking: small gaps add up over a year.`
        : "Your logged hours match what you were paid.",
      "Si tu empleador redondea tu entrada a favor de la empresa siempre, esos minutos podrían deberse. La ley sobre el redondeo está en manos de la Corte Suprema de California.",
      f ? [f.ruleId] : [],
    );
  }
  if (/deadline|how long|claim|plazo|reclamo/.test(q)) {
    return say(
      "You generally have 3 years from each payday to claim unpaid wages and break premiums in California. The friendly note is the fastest route. A state claim with the Labor Commissioner is free but slow: a 2024 audit found a median of about 854 days to a decision.",
      "Por lo general tienes 3 años desde cada día de pago para reclamar salarios y primas de descanso en California.",
    );
  }
  if (/lawyer|abogad|legal/.test(q)) {
    return say(
      "For larger amounts, or if coworkers have the same problem, a worker center or legal aid can help for free. Wage-and-hour lawyers usually work on contingency, so you pay nothing up front.",
      "Para montos grandes, o si tus compañeros tienen el mismo problema, un centro de trabajadores o ayuda legal gratuita puede ayudarte.",
      [],
      true,
    );
  }
  return say(
    `This paycheck has ${report.findings.filter((f) => f.amount > 0).length} possible problems adding up to about ${money(report.total)}. Ask about overtime, meal breaks, rounding, deadlines or retaliation, or connect Claude for answers to any question.`,
    `Este cheque tiene posibles problemas por unos ${money(report.total)}. Pregunta sobre tiempo extra, comidas, redondeo o plazos.`,
  );
}
