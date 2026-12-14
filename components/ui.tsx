"use client";

import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { buttonClass } from "./site";
import { CONFIDENCE_LABEL } from "@/lib/rules";
import type { AiSource, Confidence } from "@/lib/types";

export const inputCls =
  "w-full rounded-lg border border-line bg-card px-3 py-2 text-[0.95rem] text-ink placeholder:text-ink-soft/70 focus:border-ink focus:outline-none";

export function Btn({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "light" | "quiet"; size?: "md" | "sm" }) {
  return <button type="button" className={`${buttonClass(variant, size)} ${className}`} {...props} />;
}

const CONF_STYLE: Record<Confidence, string> = {
  strong: "bg-owed-bg text-owed",
  presumed: "bg-presumed-bg text-presumed",
  "your-account": "bg-presumed-bg text-presumed",
  "pending-law": "bg-pending-bg text-pending",
  info: "bg-line-soft text-ink-soft",
};

export function ConfidencePill({ c }: { c: Confidence }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${CONF_STYLE[c]}`}>
      {CONFIDENCE_LABEL[c]}
    </span>
  );
}

export function SparkIcon({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={className} fill="currentColor">
      <path d="M8 0.8l1.5 4.6 4.7 1.6-4.7 1.6L8 13.2 6.5 8.6 1.8 7l4.7-1.6zM13.2 10.6l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z" />
    </svg>
  );
}

/** Marks anything the AI did. Every AI output in the product carries one. */
export function AiBadge({ label = "AI", source }: { label?: string; source?: AiSource }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-ai-bg px-2 py-0.5 text-xs font-semibold text-ai">
      <SparkIcon />
      {label}
      {source && <span className="font-normal opacity-80">· {source === "claude" ? "Claude" : "demo"}</span>}
    </span>
  );
}

/** Asks the server once whether Claude is connected. */
export function useAiStatus(): "claude" | "demo" | null {
  const [mode, setMode] = useState<"claude" | "demo" | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/api/status")
      .then((r) => r.json())
      .then((d: { claude: boolean }) => live && setMode(d.claude ? "claude" : "demo"))
      .catch(() => live && setMode("demo"));
    return () => {
      live = false;
    };
  }, []);
  return mode;
}

export function AiStatus() {
  const mode = useAiStatus();
  if (!mode) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${mode === "claude" ? "bg-ai-bg text-ai" : "bg-line-soft text-ink-soft"}`}
      title={mode === "claude" ? "AI features run on Claude" : "No Claude key on this server: AI features show saved demo results"}
    >
      <SparkIcon />
      {mode === "claude" ? "AI: Claude connected" : "AI: demo mode"}
    </span>
  );
}

export async function postJson<T>(url: string, body: unknown): Promise<T & { notice?: string }> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = (await res.json()) as T & { error?: string; notice?: string };
  if (!res.ok || data.error) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data;
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "error" }) {
  return (
    <p className={`rounded-lg px-3 py-2 text-sm ${tone === "error" ? "bg-owed-bg text-owed" : "bg-line-soft text-ink-soft"}`}>{children}</p>
  );
}

export function Spinner() {
  return <span aria-hidden className="inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />;
}
