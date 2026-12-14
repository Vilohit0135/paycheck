import type { CityId, EmployerType } from "./types";

/**
 * California minimum wages by city, with effective dates.
 * Researched December 2026. These must be checked against official bulletins before real use:
 * see research_notes/Paycheck Guard market and feasibility/california_wage_rules.md.
 */
type Step = { from: string; rate: number };

export const CITIES: Record<CityId, { name: string; steps: Step[]; note?: string }> = {
  state: { name: "California (statewide)", steps: [{ from: "2026-01-01", rate: 16.9 }, { from: "2027-01-01", rate: 17.4 }] },
  "la-city": { name: "Los Angeles (city)", steps: [{ from: "2025-07-01", rate: 17.87 }, { from: "2026-07-01", rate: 18.42 }] },
  "la-county": {
    name: "Los Angeles County (unincorporated)",
    steps: [{ from: "2025-07-01", rate: 17.81 }, { from: "2026-07-01", rate: 18.47 }],
  },
  "santa-monica": { name: "Santa Monica", steps: [{ from: "2025-07-01", rate: 17.81 }, { from: "2026-07-01", rate: 18.47 }] },
  "west-hollywood": { name: "West Hollywood", steps: [{ from: "2026-01-01", rate: 20.25 }, { from: "2027-01-01", rate: 20.94 }] },
  pasadena: { name: "Pasadena", steps: [{ from: "2026-07-01", rate: 18.57 }] },
  "san-diego": { name: "San Diego", steps: [{ from: "2026-01-01", rate: 17.75 }, { from: "2027-01-01", rate: 18.35 }] },
  sf: { name: "San Francisco", steps: [{ from: "2025-07-01", rate: 19.18 }, { from: "2026-07-01", rate: 19.61 }] },
  oakland: {
    name: "Oakland",
    steps: [{ from: "2026-01-01", rate: 17.34 }],
    note: "Oakland's 2027 rate wasn't announced when this table was built, so the state rate applies where it's higher.",
  },
  berkeley: { name: "Berkeley", steps: [{ from: "2025-07-01", rate: 19.18 }, { from: "2026-07-01", rate: 19.61 }] },
  emeryville: { name: "Emeryville", steps: [{ from: "2025-07-01", rate: 19.9 }, { from: "2026-07-01", rate: 20.34 }] },
  "san-jose": { name: "San Jose", steps: [{ from: "2026-01-01", rate: 18.45 }, { from: "2027-01-01", rate: 19.0 }] },
  "mountain-view": { name: "Mountain View", steps: [{ from: "2026-01-01", rate: 19.7 }, { from: "2027-01-01", rate: 20.25 }] },
  sunnyvale: { name: "Sunnyvale", steps: [{ from: "2026-01-01", rate: 19.5 }, { from: "2027-01-01", rate: 20.05 }] },
  "palo-alto": { name: "Palo Alto", steps: [{ from: "2026-01-01", rate: 18.7 }, { from: "2027-01-01", rate: 19.25 }] },
};

export const FAST_FOOD_RATE = 20.0;

function stepRate(steps: Step[], date: string): number {
  let rate = 0;
  for (const s of steps) if (s.from <= date) rate = s.rate;
  return rate;
}

/** The highest minimum wage that applies on a date: state, city, or the fast-food rate. */
export function minimumWage(city: CityId, date: string, employerType: EmployerType): number {
  const state = stepRate(CITIES.state.steps, date);
  const local = city === "state" ? 0 : stepRate(CITIES[city].steps, date);
  const fastFood = employerType === "fast-food" ? FAST_FOOD_RATE : 0;
  return Math.max(state, local, fastFood);
}

export const CITY_OPTIONS = (Object.keys(CITIES) as CityId[]).map((id) => ({ id, name: CITIES[id].name }));
