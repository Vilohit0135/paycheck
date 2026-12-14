"use client";

import type { ReactNode } from "react";
import type { AiSource } from "@/lib/types";

export type Upload = { text?: string; fileBase64?: string; mediaType?: string };
export type ReadMeta = { source: AiSource; unclear: string[]; notice?: string };

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function readFile(file: File): Promise<Upload> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve({ fileBase64: String(r.result).split(",")[1], mediaType: file.type || "image/jpeg" });
    r.onerror = () => reject(new Error("Couldn't read that file."));
    r.readAsDataURL(file);
  });
}

export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function SourceTabs<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { id: T; label: string; hint?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`rounded-lg border px-3.5 py-2 text-sm font-semibold ${value === o.id ? "border-ink bg-ink text-white" : "border-line bg-card hover:border-ink-soft"}`}
        >
          {o.label}
          {o.hint && <span className={`ml-1.5 text-xs font-normal ${value === o.id ? "text-white/70" : "text-ink-soft"}`}>{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}

export function CheckRow({ ok, warn, children }: { ok: boolean; warn?: boolean; children: ReactNode }) {
  return (
    <li className="flex gap-2">
      <span aria-hidden className={`mt-0.5 ${ok ? "text-ok" : warn ? "text-presumed" : "text-owed"}`}>
        {ok ? "✓" : warn ? "!" : "✗"}
      </span>
      <span>{children}</span>
    </li>
  );
}

export function StepCard({ title, badge, lead, children }: { title: string; badge?: ReactNode; lead?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-[1.5rem]">{title}</h2>
        {badge}
      </div>
      {lead && <p className="mt-1 max-w-3xl text-sm text-ink-soft">{lead}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
