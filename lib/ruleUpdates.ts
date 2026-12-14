// The "what's changing" feed for the places a worker works: minimum wage changes (recent and coming), court cases
// and new laws to watch. Built from the dated tables in rates.ts plus a short list of items from the research notes
// (research_notes/Paycheck Guard market and feasibility/california_wage_rules.md, researched December 2026).
import { CITIES, minimumWage } from "./rates";
import type { CityId, EmployerType } from "./types";

/** When the bundled rules library was last researched. In the real app this comes from the rules service. */
export const RULES_LIBRARY_DATE = "2026-12-02";

export type FeedPlace = { id: string; name: string; city: CityId; employerType: EmployerType; rate: number | null };

export type RuleUpdate = {
  key: string;
  date: string | null;
  kind: "recent" | "upcoming" | "watch" | "new-law";
  area: string;
  title: string;
  body: string;
  /** What it means for each workplace it touches. */
  impacts: { place: string; text: string; tone: "owed" | "ok" | "info" }[];
};

const money = (n: number) => `$${n.toFixed(2)}`;

function addMonths(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 10);
}

/** Minimum wage changes in the last 6 months and the next 12, for California and each workplace's city. */
function wageChanges(places: FeedPlace[], today: string): RuleUpdate[] {
  const from = addMonths(today, -6);
  const to = addMonths(today, 12);
  const areas = new Set<CityId>(["state", ...places.map((p) => p.city)]);
  const out: RuleUpdate[] = [];
  for (const area of areas) {
    for (const step of CITIES[area].steps) {
      if (step.from < from || step.from > to) continue;
      const upcoming = step.from > today;
      const touched = places.filter((p) => area === "state" || p.city === area);
      const impacts = touched.map((p) => {
        const before = minimumWage(p.city, prevDay(step.from), p.employerType);
        const after = minimumWage(p.city, step.from, p.employerType);
        if (after <= before) {
          return { place: p.name, text: `No change for you: ${p.employerType === "fast-food" ? "the fast-food" : "your city's"} rate of ${money(after)} is already higher.`, tone: "info" as const };
        }
        if (p.rate !== null && p.rate < after) {
          return {
            place: p.name,
            text: upcoming
              ? `Your rate of ${money(p.rate)} will be too low. It should go up to at least ${money(after)}.`
              : `Your rate of ${money(p.rate)} is below this. We flag it on every paycheck.`,
            tone: "owed" as const,
          };
        }
        return { place: p.name, text: `Your rate${p.rate !== null ? ` of ${money(p.rate)}` : ""} is at or above it.`, tone: "ok" as const };
      });
      out.push({
        key: `mw-${area}-${step.from}`,
        date: step.from,
        kind: upcoming ? "upcoming" : "recent",
        area: area === "state" ? "California" : CITIES[area].name,
        title: `${upcoming ? "Minimum wage goes up" : "Minimum wage went up"} to ${money(step.rate)}`,
        body:
          area === "state"
            ? "The statewide rate, raised every January 1 with inflation. Cities with their own higher rate keep theirs."
            : `The local rate for every hour worked in ${CITIES[area].name.replace(/ \(city\)$/, "")}.`,
        impacts,
      });
    }
  }
  return out;
}

function prevDay(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Items to watch that aren't a dated rate change. */
function watchList(places: FeedPlace[]): RuleUpdate[] {
  const names = places.map((p) => p.name);
  const all = (text: string, tone: "owed" | "ok" | "info" = "info") => names.map((place) => ({ place, text, tone }));
  const items: RuleUpdate[] = [
    {
      key: "camp-home-depot",
      date: null,
      kind: "watch",
      area: "California",
      title: "Clock-in rounding: the California Supreme Court hasn't ruled yet",
      body: "Camp v. Home Depot asks whether an employer that records exact minutes must pay every one of them. Review was granted in February 2023; no decision as of December 2026. When it comes, we update the rounding check the same day.",
      impacts: all("Any rounding finding is marked \"depends on a pending court case\" until then."),
    },
    {
      key: "fast-food-council",
      date: null,
      kind: "watch",
      area: "California",
      title: "Fast-food minimum wage stays at $20.00 for now",
      body: "The state Fast Food Council can raise it each year. An increase to $20.70 was proposed but never voted on.",
      impacts: places.filter((p) => p.employerType === "fast-food").map((p) => ({ place: p.name, text: "You're paid under this rule, so a raise would apply to you.", tone: "info" as const })),
    },
    {
      key: "sb-1316",
      date: "2027-01-01",
      kind: "new-law",
      area: "California",
      title: "New in 2027: employers that hide records can lose them as evidence",
      body: "Under SB 1316, documents an employer doesn't hand over when the Labor Commissioner asks may be kept out of a wage claim. Your own hour log matters even more.",
      impacts: all("Keep logging your hours: it's your record if theirs is missing."),
    },
  ];
  if (places.some((p) => p.city === "oakland")) {
    items.push({
      key: "oakland-2027",
      date: null,
      kind: "watch",
      area: "Oakland",
      title: "Oakland's 2027 minimum wage isn't announced yet",
      body: "Until the city publishes it, we check against the higher of Oakland's 2026 rate and the state rate.",
      impacts: places.filter((p) => p.city === "oakland").map((p) => ({ place: p.name, text: "We'll recheck your paychecks when the rate is out.", tone: "info" as const })),
    });
  }
  if (places.some((p) => ["la-city", "la-county", "santa-monica", "pasadena", "west-hollywood", "sf", "berkeley", "emeryville"].includes(p.city))) {
    items.push({
      key: "july-2027",
      date: "2027-07-01",
      kind: "watch",
      area: "Your cities",
      title: "July 1, 2027 city rates are announced in the spring",
      body: "Los Angeles, Santa Monica, San Francisco and other cities raise their rates every July 1. We add the new numbers as soon as each city publishes them.",
      impacts: [],
    });
  }
  return items.filter((i) => i.kind !== "watch" || i.impacts.length > 0 || i.key === "july-2027");
}

export function ruleFeed(places: FeedPlace[], today: string): RuleUpdate[] {
  const changes = wageChanges(places, today);
  const watch = watchList(places);
  const upcoming = [...changes.filter((c) => c.kind === "upcoming"), ...watch.filter((w) => w.kind === "new-law" && w.date && w.date > today)].sort((a, b) =>
    (a.date ?? "").localeCompare(b.date ?? ""),
  );
  const recent = changes.filter((c) => c.kind === "recent").sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const rest = watch.filter((w) => !upcoming.includes(w));
  return [...upcoming, ...recent, ...rest];
}
