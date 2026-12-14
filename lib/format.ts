const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function money(n: number): string {
  return usd.format(n);
}

/** $1,240 without cents when the amount is whole or large. */
export function moneyShort(n: number): string {
  return n >= 1000 || Number.isInteger(n) ? `$${Math.round(n).toLocaleString("en-US")}` : usd.format(n);
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** 7.63 -> "7h 38m" */
export function hm(hours: number): string {
  const total = Math.round(hours * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

/** 0.35 -> "21 minutes", 1.5 -> "1 hour 30 minutes" */
export function durationWords(hours: number): string {
  const total = Math.round(hours * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  const hs = h ? `${h} hour${h === 1 ? "" : "s"}` : "";
  const ms = m ? `${m} minute${m === 1 ? "" : "s"}` : "";
  return [hs, ms].filter(Boolean).join(" ") || "0 minutes";
}

export function hoursDecimal(hours: number): string {
  return hours.toFixed(2);
}

function parse(date: string) {
  return new Date(`${date}T12:00:00Z`);
}

/** "2026-11-23" -> "Mon, Nov 23" */
export function dayLabel(date: string): string {
  return parse(date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}

/** "2026-11-23" -> "Nov 23" */
export function shortDate(date: string): string {
  return parse(date).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

/** "2026-11-23" -> "November 23, 2026" */
export function longDate(date: string): string {
  return parse(date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/** "16:15" -> "4:15 pm" */
export function clock(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function dayOfWeek(date: string): number {
  return parse(date).getUTCDay();
}

export function addDays(date: string, days: number): string {
  const d = parse(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
