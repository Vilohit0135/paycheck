// Notes about the wage rules at a work location: what Paycheck Guard checks, and local rules it only explains for now.
// Sources: research_notes/Paycheck Guard market and feasibility/california_wage_rules.md (researched December 2026).
import { CITIES, FAST_FOOD_RATE, minimumWage } from "./rates";
import type { CityId, EmployerType } from "./types";

export type RuleNote = {
  title: string;
  body: string;
  /** "checked": the rule engine checks it on every paycheck. "info": explained only, not yet checked. */
  status: "checked" | "info";
  scope: "local" | "state";
};

export type LocationRules = {
  area: string;
  minimum: number;
  next: { date: string; rate: number } | null;
  notes: RuleNote[];
};

const LOCAL: Partial<Record<CityId, RuleNote[]>> = {
  "la-city": [
    {
      title: "Hotel workers: $25.00 plus $4.25 for health care",
      body: "At hotels with 60 or more rooms (50 or more near LAX), including restaurants and shops inside them. $29.25 an hour if no health benefits are given.",
      status: "info",
      scope: "local",
    },
    {
      title: "Fair Work Week for large retailers",
      body: "Retailers with 300+ employees worldwide must post schedules 14 days ahead, pay extra for last-minute changes, and give 10 hours between shifts.",
      status: "info",
      scope: "local",
    },
  ],
  "la-county": [
    {
      title: "Fair Workweek for large retailers",
      body: "In unincorporated areas since July 1, 2025: retailers with 300+ employees worldwide must post schedules 14 days ahead and pay for late changes.",
      status: "info",
      scope: "local",
    },
  ],
  "santa-monica": [
    {
      title: "Hotel workers: $25.00",
      body: "Hotel employees, and workers at businesses on hotel premises, have a higher minimum wage than the city rate.",
      status: "info",
      scope: "local",
    },
  ],
  "west-hollywood": [
    {
      title: "Hotel workers have a separate rate",
      body: "Listed at $20.87 from July 1, 2026, which is below the general rate. We're confirming it with the city.",
      status: "info",
      scope: "local",
    },
  ],
  "san-diego": [
    {
      title: "Hotels, amusement parks and event centers pay more",
      body: "$19.00 at covered hotels and amusement parks, $21.06 at covered event centers.",
      status: "info",
      scope: "local",
    },
  ],
  sf: [
    {
      title: "Schedule rules for chain stores and restaurants",
      body: "Chains with 40+ locations worldwide and 20+ workers in SF: schedules 2 weeks ahead, 1 to 4 hours of extra pay for late changes or unused on-call shifts.",
      status: "info",
      scope: "local",
    },
  ],
  oakland: [
    {
      title: "The 2027 rate isn't announced yet",
      body: "Until it is, we check against the higher of Oakland's 2026 rate and the state rate. Oakland hotel workers also have their own rate, not yet in our library.",
      status: "info",
      scope: "local",
    },
  ],
  emeryville: [
    {
      title: "Fair Workweek",
      body: "Retail and fast-food employers with 56+ employees worldwide must post schedules 14 days ahead.",
      status: "info",
      scope: "local",
    },
  ],
  berkeley: [
    {
      title: "Fair Workweek",
      body: "Some larger employers must give schedules in advance and pay for late changes.",
      status: "info",
      scope: "local",
    },
  ],
};

export const STATE: RuleNote[] = [
  {
    title: "Daily overtime, meal and rest breaks",
    body: "Overtime after 8 hours in a day, a meal by the end of the 5th hour, a 10-minute rest per 4 hours. Every missed break is worth an hour of pay.",
    status: "checked",
    scope: "state",
  },
  {
    title: "No tip credit",
    body: "Tips come on top of the full minimum wage, and they belong to workers. Managers can't take a share.",
    status: "info",
    scope: "state",
  },
  {
    title: "Sent home early? Reporting time pay",
    body: "If you show up and get less than half your scheduled shift, you're owed pay for half the shift: at least 2 hours, at most 4.",
    status: "info",
    scope: "state",
  },
  {
    title: "Split shifts",
    body: "An unpaid gap of more than an hour in your day earns 1 extra hour at the minimum wage, unless your pay is already well above it.",
    status: "info",
    scope: "state",
  },
];

export function nextRaise(city: CityId, today: string, type: EmployerType): { date: string; rate: number } | null {
  const dates = [...CITIES.state.steps, ...(city === "state" ? [] : CITIES[city].steps)]
    .map((s) => s.from)
    .filter((d) => d > today)
    .sort();
  const now = minimumWage(city, today, type);
  for (const d of dates) {
    const rate = minimumWage(city, d, type);
    if (rate > now) return { date: d, rate };
  }
  return null;
}

export function locationRules(city: CityId, type: EmployerType, today: string, placeName?: string): LocationRules {
  const local: RuleNote[] = [...(LOCAL[city] ?? [])];
  if (city === "state") {
    local.unshift({
      title: `${placeName || "This city"} uses the state minimum wage`,
      body: "It isn't one of the 14 cities with their own minimum wage in our library, so the California rate applies. Some smaller cities have their own; tell us if yours does.",
      status: "checked",
      scope: "local",
    });
  } else {
    local.unshift({
      title: `${CITIES[city].name} has its own minimum wage`,
      body: "It's higher than the state rate, and it applies to every hour you work inside the city, even if your employer is based somewhere else.",
      status: "checked",
      scope: "local",
    });
  }
  if (type === "fast-food") {
    local.push({
      title: `Fast-food chains: ${"$" + FAST_FOOD_RATE.toFixed(2)} statewide`,
      body: "For chains with 60+ locations nationwide. We use whichever is higher, this or the local rate.",
      status: "checked",
      scope: "state",
    });
  }
  return {
    area: city === "state" ? `California statewide${placeName ? ` (${placeName})` : ""}` : CITIES[city].name,
    minimum: minimumWage(city, today, type),
    next: nextRaise(city, today, type),
    notes: [...local, ...STATE],
  };
}
