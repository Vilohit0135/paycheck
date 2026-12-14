"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { Btn, inputCls, Notice, Spinner } from "@/components/ui";
import { CITIES, CITY_OPTIONS } from "@/lib/rates";
import { SAMPLE_JOBS } from "@/lib/sample";
import type { CityId } from "@/lib/types";
import { cityFor, employerTypeHint, placeAt, searchPlaces, type Workplace } from "@/lib/workplace";
import type { Job } from "./jobs";
import { LocationRulesNote } from "./LocationRules";
import { StepCard } from "./shared";
import { WorkplaceMap, ZONE_METERS } from "./WorkplaceMap";

const LA = { lng: -118.3287, lat: 34.0928 };

/** "Where am I right now?": the rules at the worker's current location, from the phone's GPS. */
export function HereNow({ onUse, useLabel = "I work here: use this spot" }: { onUse?: (w: Workplace) => void; useLabel?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const [here, setHere] = useState<Workplace | null>(null);
  const [error, setError] = useState("");

  function locate() {
    if (!navigator.geolocation) {
      setState("error");
      setError("This browser can't share its location.");
      return;
    }
    setState("busy");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const w = await placeAt(pos.coords.longitude, pos.coords.latitude);
        if (!w) {
          setState("error");
          setError("Couldn't find an address for where you are.");
          return;
        }
        setHere(w);
        setState("idle");
      },
      () => {
        setState("error");
        setError("Location is off or was blocked. You can still search for your workplace.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  if (here) {
    const city = cityFor(here);
    return (
      <div className="fade-in space-y-3 rounded-xl border-2 border-ink p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">You are here now</p>
            <p className="font-semibold">{here.address}</p>
          </div>
          <button type="button" className="text-sm text-ink-soft underline" onClick={() => setHere(null)}>
            Close
          </button>
        </div>
        {here.region && here.region !== "CA" ? (
          <Notice>This spot is outside California. Paycheck Guard only has California rules for now.</Notice>
        ) : (
          <LocationRulesNote city={city} placeName={here.place} heading={`Work rules where you are: ${city === "state" ? here.place || "California" : CITIES[city].name}`} />
        )}
        <div className="flex flex-wrap gap-3">
          {onUse && (
            <Btn variant="secondary" size="sm" onClick={() => onUse({ ...here, name: "" })}>
              {useLabel}
            </Btn>
          )}
          <Btn variant="quiet" size="sm" onClick={() => setHere(null)}>
            Close
          </Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <Btn variant="quiet" size="sm" onClick={locate} disabled={state === "busy"}>
        {state === "busy" ? <Spinner /> : <span aria-hidden>◎</span>} Rules where I am now
      </Btn>
      {state === "error" && <span className="text-owed">{error}</span>}
    </div>
  );
}

/** Add one workplace: search or tap the map, confirm the name and which city's rules apply. */
export function WorkplaceStep({
  jobs,
  onAdd,
  onCancel,
}: {
  jobs: Job[];
  onAdd: (w: Workplace, city: CityId) => void;
  onCancel?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Workplace[]>([]);
  const [draft, setDraft] = useState<Workplace | null>(null);
  const [draftCity, setDraftCity] = useState<CityId>("state");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const center = useRef(LA);
  const saved = useMemo(() => jobs.map((j) => j.workplace), [jobs]);
  const sample = SAMPLE_JOBS.find((sj) => !jobs.some((j) => j.workplace.lng === sj.workplace.lng && j.workplace.lat === sj.workplace.lat)) ?? null;

  function pick(w: Workplace | null) {
    setDraft(w);
    if (w) setDraftCity(cityFor(w));
  }

  async function search(e?: FormEvent) {
    e?.preventDefault();
    if (!query.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const found = await searchPlaces(query.trim(), center.current);
      setResults(found);
      if (!found.length) setError("Nothing found nearby. Try the street name, or drop a pin on the map.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function drop(lng: number, lat: number) {
    const w = await placeAt(lng, lat);
    pick(w ?? { name: "", address: "Pinned location", lng, lat, place: "", region: "CA", county: null, categories: [], brand: null });
  }

  function add() {
    if (draft) onAdd(draft, draftCity);
  }

  const outsideCa = draft && draft.region && draft.region !== "CA";
  const detected = draft ? cityFor(draft) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr]">
      <div className="space-y-6">
        {(
          <StepCard
            title={jobs.length ? "Add another workplace" : "Where do you work?"}
            lead={
              jobs.length
                ? "Working two jobs is common. Add each one: every paycheck gets checked, and your hours are watched across all of them."
                : "Find your store or restaurant on the map. Its address decides which minimum wage and local rules apply, and later it's where the app reminds you to clock in."
            }
          >
            <form onSubmit={search} className="flex gap-2">
              <label className="sr-only" htmlFor="wp-search">
                Search for your workplace
              </label>
              <input id="wp-search" className={inputCls} placeholder="e.g. Target Hollywood, or 123 Main St" value={query} onChange={(e) => setQuery(e.target.value)} />
              <Btn type="submit" disabled={busy || !query.trim()}>
                {busy ? <Spinner /> : "Search"}
              </Btn>
            </form>
            <div className="mt-3">
              <HereNow onUse={pick} />
            </div>
            {error && (
              <div className="mt-3">
                <Notice tone="error">{error}</Notice>
              </div>
            )}

            {results.length > 0 && (
              <ul className="mt-3 max-h-64 divide-y divide-line-soft overflow-auto rounded-xl border border-line">
                {results.map((r) => {
                  const active = draft && r.lng === draft.lng && r.lat === draft.lat;
                  return (
                    <li key={`${r.lng},${r.lat}`}>
                      <button type="button" onClick={() => pick(r)} className={`block w-full px-3 py-2.5 text-left text-sm hover:bg-paper ${active ? "bg-mark/40" : ""}`}>
                        <span className="block font-semibold">{r.name}</span>
                        <span className="block text-ink-soft">{r.address}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {draft ? (
              <div className="fade-in mt-4 rounded-xl border-2 border-ink p-4">
                <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">{jobs.length ? `Job ${jobs.length + 1}` : "Your workplace"}</p>
                <label className="mt-1 block">
                  <span className="sr-only">Workplace name</span>
                  <input
                    className="w-full border-b border-line bg-transparent py-1 font-display text-[1.2rem] font-bold focus:border-ink focus:outline-none"
                    value={draft.name}
                    placeholder="What's the business called?"
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  />
                </label>
                <p className="mt-1 text-sm text-ink-soft">{draft.address}</p>
                {outsideCa ? (
                  <div className="mt-3">
                    <Notice tone="error">Paycheck Guard checks California workplaces for now. This one looks like it&apos;s in {draft.region}.</Notice>
                  </div>
                ) : (
                  <div className="mt-3 space-y-3 text-sm">
                    <label className="block">
                      <span className="font-semibold">Wage rules</span>
                      <select className={`${inputCls} mt-1`} value={draftCity} onChange={(e) => setDraftCity(e.target.value as CityId)}>
                        {CITY_OPTIONS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {`${c.id === "state" ? `California statewide${draft.place && detected === "state" ? ` (${draft.place})` : ""}` : c.name}${c.id === detected ? " · from the map" : ""}`}
                          </option>
                        ))}
                      </select>
                      {detected === "state" && draft.county === "Los Angeles County" && (
                        <span className="mt-1 block text-xs text-presumed">If it&apos;s in unincorporated LA County, pick that.</span>
                      )}
                    </label>
                    <LocationRulesNote city={draftCity} employerType={employerTypeHint(draft)} placeName={draft.place} heading="Note: the work rules at this location" />
                    <p className="text-xs text-ink-soft">Arrival zone: {ZONE_METERS} m around the pin, for clock-in reminders later.</p>
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-3">
                  <Btn onClick={add} disabled={Boolean(outsideCa) || !draft.name.trim()}>
                    This is where I work: next, my position
                  </Btn>
                  <Btn variant="quiet" onClick={() => setDraft(null)}>
                    Pick another place
                  </Btn>
                </div>
              </div>
            ) : (
              sample && (
                <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-ink-soft">
                  <Btn variant="secondary" onClick={() => pick(sample.workplace)}>
                    {sample === SAMPLE_JOBS[0] ? "Use the sample workplace" : "Use the sample second job"}
                  </Btn>
                  <span>{sample === SAMPLE_JOBS[0] ? "Maria's restaurant on Melrose, Los Angeles" : "Maria's weekend cashier job in Santa Monica"}</span>
                </div>
              )
            )}
            {onCancel && (
              <div className="mt-4 border-t border-line-soft pt-3">
                <button type="button" className="text-sm text-ink-soft underline" onClick={onCancel}>
                  Cancel and go back to my workplaces
                </button>
              </div>
            )}
          </StepCard>
        )}
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <WorkplaceMap
          center={LA}
          results={results}
          selected={draft}
          saved={saved}
          onMapClick={drop}
          onResultClick={pick}
          onMove={(c) => (center.current = c)}
        />
      </div>
    </div>
  );
}
