// Finding the worker's workplace on a map, and turning its address into the rules that apply there.
// Uses Mapbox's public search APIs from the browser with a public (pk.) token.
import type { CityId, EmployerType } from "./types";

export type Workplace = {
  name: string;
  address: string;
  lng: number;
  lat: number;
  /** The city name Mapbox gives for the address, e.g. "Los Angeles". */
  place: string;
  /** Two-letter state code, e.g. "CA". */
  region: string;
  county: string | null;
  categories: string[];
  brand: string | null;
};

export const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";

const CITY_BY_PLACE: Record<string, CityId> = {
  "los angeles": "la-city",
  "santa monica": "santa-monica",
  "west hollywood": "west-hollywood",
  pasadena: "pasadena",
  "san diego": "san-diego",
  "san francisco": "sf",
  oakland: "oakland",
  berkeley: "berkeley",
  emeryville: "emeryville",
  "san jose": "san-jose",
  "mountain view": "mountain-view",
  sunnyvale: "sunnyvale",
  "palo alto": "palo-alto",
};

/** The minimum-wage area for a workplace. Cities without their own minimum wage use the state rate. */
export function cityFor(w: Pick<Workplace, "place" | "region">): CityId {
  return CITY_BY_PLACE[w.place.trim().toLowerCase()] ?? "state";
}

/** A first guess at the kind of workplace, from the map's category. The worker confirms it. */
export function employerTypeHint(w: Pick<Workplace, "categories" | "brand">): EmployerType {
  const c = w.categories.map((x) => x.toLowerCase());
  if (c.some((x) => x.includes("fast food")) && w.brand) return "fast-food";
  if (c.some((x) => /restaurant|food|cafe|coffee|bar|bakery/.test(x))) return "restaurant";
  if (c.length) return "retail";
  return "restaurant";
}

type MapboxFeature = {
  geometry: { coordinates: [number, number] };
  properties: {
    name?: string;
    full_address?: string;
    place_formatted?: string;
    poi_category?: string[];
    brand?: string[];
    context?: {
      place?: { name?: string };
      district?: { name?: string };
      region?: { region_code?: string; name?: string };
    };
  };
};

function toWorkplace(f: MapboxFeature, fallbackName?: string): Workplace {
  const p = f.properties;
  return {
    name: p.name ?? fallbackName ?? "My workplace",
    address: p.full_address ?? p.place_formatted ?? "",
    lng: f.geometry.coordinates[0],
    lat: f.geometry.coordinates[1],
    place: p.context?.place?.name ?? "",
    region: p.context?.region?.region_code ?? "",
    county: p.context?.district?.name ?? null,
    categories: p.poi_category ?? [],
    brand: p.brand?.[0] ?? null,
  };
}

/** Search for a business or address by name, close to the map's center. */
export async function searchPlaces(query: string, near: { lng: number; lat: number }): Promise<Workplace[]> {
  const url = new URL("https://api.mapbox.com/search/searchbox/v1/forward");
  url.search = new URLSearchParams({
    q: query,
    proximity: `${near.lng},${near.lat}`,
    country: "us",
    types: "poi,address",
    limit: "8",
    language: "en",
    access_token: MAPBOX_TOKEN,
  }).toString();
  const res = await fetch(url);
  if (!res.ok) throw new Error("Map search isn't working right now. Try again, or drop a pin on the map.");
  const data = (await res.json()) as { features: MapboxFeature[] };
  return data.features.map((f) => toWorkplace(f));
}

/** The address at a point the worker tapped on the map. */
export async function placeAt(lng: number, lat: number): Promise<Workplace | null> {
  const url = new URL("https://api.mapbox.com/search/geocode/v6/reverse");
  url.search = new URLSearchParams({
    longitude: String(lng),
    latitude: String(lat),
    types: "address",
    limit: "1",
    access_token: MAPBOX_TOKEN,
  }).toString();
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = (await res.json()) as { features: MapboxFeature[] };
  const f = data.features[0];
  if (!f) return null;
  return { ...toWorkplace(f, "Pinned location"), lng, lat, name: "" };
}

/** Positions most of our first users hold. Free text is allowed too. */
export const POSITIONS = [
  "Cook",
  "Prep cook",
  "Dishwasher",
  "Server",
  "Bartender",
  "Host",
  "Barista",
  "Cashier",
  "Sales associate",
  "Stock associate",
  "Shift lead",
  "Warehouse associate",
];
