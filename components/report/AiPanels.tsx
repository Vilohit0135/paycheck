"use client";

import { useState } from "react";
import { money } from "@/lib/format";
import type { AiSource, Language, Report } from "@/lib/types";
import { AiBadge, Btn, inputCls, Notice, postJson, SparkIcon, Spinner } from "../ui";

function LangToggle({ value, onChange }: { value: Language; onChange: (l: Language) => void }) {
  return (
    <span className="inline-flex rounded-lg border border-line p-0.5 text-sm" role="group" aria-label="Language">
      {(["en", "es"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => onChange(l)}
          aria-pressed={value === l}
          className={`rounded-md px-2.5 py-1 font-semibold ${value === l ? "bg-ink text-white" : "text-ink-soft hover:text-ink"}`}
        >
          {l === "en" ? "English" : "Español"}
        </button>
      ))}
    </span>
  );
}

function PanelHead({ title, lead, source }: { title: string; lead: string; source?: AiSource }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-[1.3rem]">{title}</h3>
        <AiBadge source={source} />
      </div>
      <p className="mt-1 text-sm text-ink-soft">{lead}</p>
    </div>
  );
}

/* ---------- Explain ---------- */

type Explanation = { headline: string; summary: string; items: { findingId: string; plain: string }[]; nextStep: string; source: AiSource };

export function ExplainPanel({ report, name }: { report: Report; name?: string }) {
  const [language, setLanguage] = useState<Language>("en");
  const [out, setOut] = useState<Explanation | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(l = language) {
    setBusy(true);
    setError(null);
    try {
      const res = await postJson<Explanation>("/api/explain", { report, language: l, name });
      setOut(res);
      setNotice(res.notice ?? null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-card p-5 sm:p-6">
      <PanelHead
        title="Explain it in plain words"
        lead="Claude turns the rule engine's findings into a short explanation, in English or Spanish. It uses only the numbers the engine found."
        source={out?.source}
      />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <LangToggle
          value={language}
          onChange={(l) => {
            setLanguage(l);
            if (out) void run(l);
          }}
        />
        <Btn size="sm" onClick={() => run()} disabled={busy}>
          {busy ? <Spinner /> : <SparkIcon />}
          {out ? "Explain again" : "Explain this paycheck"}
        </Btn>
      </div>
      {error && <div className="mt-3"><Notice tone="error">{error}</Notice></div>}
      {out && (
        <div className="fade-in mt-5 space-y-3" lang={language}>
          <p className="font-display text-[1.25rem] font-semibold">{out.headline}</p>
          <p>{out.summary}</p>
          <ul className="space-y-2 border-l-2 border-ai/40 pl-4 text-[0.95rem]">
            {out.items.map((i) => {
              const f = report.findings.find((x) => x.id === i.findingId);
              return (
                <li key={i.findingId}>
                  {f && <span className="font-semibold">{f.amount ? `${money(f.amount)}: ` : ""}</span>}
                  {i.plain}
                </li>
              );
            })}
          </ul>
          <p className="rounded-lg bg-mark/50 px-3 py-2 font-semibold">{out.nextStep}</p>
          {notice && <p className="text-xs text-ink-soft">{notice}</p>}
        </div>
      )}
    </section>
  );
}

/* ---------- Correction note ---------- */

type Note = { subject: string; body: string; source: AiSource };

export function NoteComposer({ report, name, recipient: recipientInit = "Payroll" }: { report: Report; name: string; recipient?: string }) {
  const items = report.findings.filter((f) => f.amount > 0);
  const [picked, setPicked] = useState<string[]>(items.map((f) => f.id));
  const [recipient, setRecipient] = useState(recipientInit);
  const [tone, setTone] = useState<"friendly" | "firm">("friendly");
  const [language, setLanguage] = useState<Language>("en");
  const [note, setNote] = useState<Note | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      const res = await postJson<Note>("/api/note", { report, language, tone, recipient, name, findingIds: picked });
      setNote(res);
      setNotice(res.notice ?? null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!items.length) return null;
  const total = items.filter((f) => picked.includes(f.id)).reduce((n, f) => n + f.amount, 0);

  return (
    <section className="rounded-2xl border border-line bg-card p-5 sm:p-6">
      <PanelHead
        title="Draft a friendly fix"
        lead="Most pay mistakes get fixed with one polite note. Claude drafts it from your findings; you edit it and send it yourself."
        source={note?.source}
      />
      <fieldset className="mt-4">
        <legend className="text-sm font-semibold">Include</legend>
        <ul className="mt-2 space-y-1.5">
          {items.map((f) => (
            <li key={f.id}>
              <label className="flex items-start gap-2.5 text-[0.95rem]">
                <input
                  type="checkbox"
                  className="mt-1 accent-ink"
                  checked={picked.includes(f.id)}
                  onChange={(e) => setPicked((p) => (e.target.checked ? [...p, f.id] : p.filter((x) => x !== f.id)))}
                />
                <span>
                  {f.title} <span className="font-mono text-ink-soft">{money(f.amount)}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
        <label className="block text-sm">
          <span className="font-semibold">To</span>
          <input className={`${inputCls} mt-1`} value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="Payroll, or your manager's name" />
        </label>
        <label className="block text-sm">
          <span className="font-semibold">Tone</span>
          <select className={`${inputCls} mt-1`} value={tone} onChange={(e) => setTone(e.target.value as "friendly" | "firm")}>
            <option value="friendly">Friendly first ask</option>
            <option value="firm">Polite but firm follow-up</option>
          </select>
        </label>
        <LangToggle value={language} onChange={setLanguage} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Btn onClick={run} disabled={busy || !picked.length}>
          {busy ? <Spinner /> : <SparkIcon />}
          {note ? "Draft again" : `Draft the note (${money(total)})`}
        </Btn>
      </div>
      {error && <div className="mt-3"><Notice tone="error">{error}</Notice></div>}
      {note && (
        <div className="fade-in mt-5 space-y-3">
          <label className="block text-sm">
            <span className="font-semibold">Subject</span>
            <input className={`${inputCls} mt-1`} value={note.subject} onChange={(e) => setNote({ ...note, subject: e.target.value })} />
          </label>
          <label className="block text-sm">
            <span className="font-semibold">Message</span>
            <textarea
              className={`${inputCls} mt-1 min-h-64 font-sans leading-relaxed`}
              value={note.body}
              onChange={(e) => setNote({ ...note, body: e.target.value })}
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <Btn
              size="sm"
              variant="secondary"
              onClick={async () => {
                await navigator.clipboard.writeText(`Subject: ${note.subject}\n\n${note.body}`);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? "Copied" : "Copy"}
            </Btn>
            <a
              className="inline-flex items-center rounded-lg border border-line bg-card px-3.5 py-2 text-sm font-semibold hover:border-ink-soft"
              href={`mailto:?subject=${encodeURIComponent(note.subject)}&body=${encodeURIComponent(note.body)}`}
            >
              Open in my email app
            </a>
          </div>
          <p className="text-xs text-ink-soft">
            You send it yourself. Paycheck Guard never contacts your employer. Keep a copy: the date you raised it matters.
          </p>
          {notice && <p className="text-xs text-ink-soft">{notice}</p>}
        </div>
      )}
    </section>
  );
}

/* ---------- Ask ---------- */

type Answer = { answer: string; ruleIds: string[]; seeHelp: boolean; source: AiSource };

const SUGGESTED = [
  "Why is my overtime wrong?",
  "What counts as a late meal break?",
  "Can I get in trouble for asking about this?",
  "How long do I have to claim this?",
  "¿Qué pasa con el redondeo de mi hora de entrada?",
];

export function AskBox({ report }: { report: Report }) {
  const [q, setQ] = useState("");
  const [thread, setThread] = useState<{ q: string; a?: Answer; error?: string; notice?: string }[]>([]);
  const [busy, setBusy] = useState(false);

  async function ask(question: string) {
    const text = question.trim();
    if (!text || busy) return;
    setQ("");
    setBusy(true);
    setThread((t) => [...t, { q: text }]);
    const language: Language = /[¿áéíóúñ]/i.test(text) ? "es" : "en";
    try {
      const a = await postJson<Answer>("/api/ask", { question: text, report, language });
      setThread((t) => t.map((x, i) => (i === t.length - 1 ? { ...x, a, notice: a.notice } : x)));
    } catch (e) {
      setThread((t) => t.map((x, i) => (i === t.length - 1 ? { ...x, error: (e as Error).message } : x)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-card p-5 sm:p-6">
      <PanelHead
        title="Ask about your paycheck"
        lead="Questions in English or Spanish, answered from your own check and California rules. Information, not legal advice."
        source={thread.at(-1)?.a?.source}
      />
      <ul className="mt-4 flex flex-wrap gap-2">
        {SUGGESTED.map((s) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => ask(s)}
              disabled={busy}
              className="rounded-full border border-line px-3 py-1 text-sm hover:border-ai hover:text-ai disabled:opacity-50"
            >
              {s}
            </button>
          </li>
        ))}
      </ul>
      {thread.length > 0 && (
        <ol className="mt-5 space-y-4">
          {thread.map((t, i) => (
            <li key={i} className="space-y-2">
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-ink px-4 py-2 text-white">{t.q}</p>
              {t.a ? (
                <div className="fade-in max-w-[92%] rounded-2xl rounded-bl-sm bg-ai-bg/60 px-4 py-3">
                  <p className="whitespace-pre-line">{t.a.answer}</p>
                  {(t.a.ruleIds.length > 0 || t.a.seeHelp) && (
                    <p className="mt-2 flex flex-wrap gap-2 text-xs">
                      {t.a.ruleIds.map((r) => (
                        <span key={r} className="rounded-full bg-card px-2 py-0.5 font-mono">
                          {r}
                        </span>
                      ))}
                      {t.a.seeHelp && (
                        <span className="rounded-full bg-mark px-2 py-0.5 font-semibold">Worth a free call with a worker center or legal aid</span>
                      )}
                    </p>
                  )}
                </div>
              ) : t.error ? (
                <Notice tone="error">{t.error}</Notice>
              ) : (
                <p className="flex items-center gap-2 text-sm text-ai">
                  <Spinner /> Thinking
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(q);
        }}
      >
        <input className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask anything about this paycheck" aria-label="Your question" />
        <Btn type="submit" disabled={busy || !q.trim()}>
          Ask
        </Btn>
      </form>
    </section>
  );
}
