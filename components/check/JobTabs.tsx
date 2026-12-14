"use client";

import type { Job } from "./jobs";

/** Switches between jobs in the steps that are done once per job. Hidden when there's only one job. */
export function JobTabs({ jobs, activeId, done, onSelect }: { jobs: Job[]; activeId: string; done: (j: Job) => boolean; onSelect: (id: string) => void }) {
  if (jobs.length < 2) return null;
  return (
    <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Your jobs">
      {jobs.map((j, i) => {
        const active = j.id === activeId;
        return (
          <button
            key={j.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(j.id)}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm ${active ? "border-ink bg-card shadow-sm" : "border-line hover:border-ink-soft"}`}
          >
            <span className={`grid size-6 place-items-center rounded-full font-mono text-xs font-semibold ${done(j) ? "bg-ok text-white" : "bg-ink text-mark"}`}>{done(j) ? "✓" : i + 1}</span>
            <span>
              <span className="block font-semibold">{j.workplace.name}</span>
              <span className="block text-xs text-ink-soft">{j.position.title || "Position not added yet"}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
