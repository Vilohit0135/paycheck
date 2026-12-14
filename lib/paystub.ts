import { money, round2 } from "./format";
import type { Paystub } from "./types";

/** Arithmetic checks run in code after the AI reads a paystub, so a misread number is caught, not trusted. */
export function stubArithmetic(stub: Paystub): { label: string; ok: boolean }[] {
  const checks: { label: string; ok: boolean }[] = [];
  for (const e of stub.earnings) {
    if (e.hours != null && e.rate != null) {
      const ok = Math.abs(round2(e.hours * e.rate) - e.amount) <= 0.02;
      checks.push({ label: `${e.label}: ${e.hours} h × ${money(e.rate)} = ${money(e.amount)}`, ok });
    }
  }
  const earnings = round2(stub.earnings.reduce((n, e) => n + e.amount, 0));
  checks.push({ label: `Earnings add up to the gross, ${money(stub.gross)}`, ok: Math.abs(earnings - stub.gross) <= 0.02 });
  const deductions = round2(stub.deductions.reduce((n, d) => n + d.amount, 0));
  checks.push({
    label: `Gross minus ${money(deductions)} in deductions equals the net, ${money(stub.net)}`,
    ok: Math.abs(round2(stub.gross - deductions) - stub.net) <= 0.02,
  });
  return checks;
}
