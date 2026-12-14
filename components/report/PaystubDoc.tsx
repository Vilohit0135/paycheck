import { money, round2, shortDate } from "@/lib/format";
import type { Paystub } from "@/lib/types";

/** A paystub drawn as paper. Lines paid below the right rate are struck through, with the right rate beside them. */
export function PaystubDoc({
  stub,
  regularRate,
  compact = false,
  animate = false,
}: {
  stub: Paystub;
  regularRate?: number;
  compact?: boolean;
  animate?: boolean;
}) {
  const deductions = round2(stub.deductions.reduce((n, d) => n + d.amount, 0));
  return (
    <figure
      className={`stub-paper rounded-xl border border-line font-mono text-[0.8rem] leading-7 shadow-[0_18px_40px_-28px_rgb(16_35_28/0.45)] ${compact ? "p-4" : "p-5 sm:p-6"}`}
      aria-label={`Paystub from ${stub.employer}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-dashed border-line pb-2">
        <span className="font-semibold tracking-wide uppercase">{stub.employer}</span>
        <span className="text-ink-soft">Earnings statement</span>
      </div>
      <div className="grid grid-cols-2 gap-x-4 py-2 text-ink-soft">
        <span>{stub.employee}</span>
        <span className="text-right">{stub.employeeId ?? "No employee ID"}</span>
        <span>
          {shortDate(stub.periodStart)} to {shortDate(stub.periodEnd)}
        </span>
        <span className="text-right">Paid {shortDate(stub.payDate)}</span>
        {!stub.employerAddress && (
          <span className="col-span-2 text-owed">[ employer address missing ]</span>
        )}
      </div>
      <table className="w-full">
        <thead className="text-ink-soft">
          <tr className="border-b border-dashed border-line">
            <th className="text-left font-normal">Earnings</th>
            <th className="text-right font-normal">Hours</th>
            <th className="text-right font-normal">Rate</th>
            <th className="text-right font-normal">Amount</th>
          </tr>
        </thead>
        <tbody>
          {stub.earnings.map((e) => {
            const due =
              regularRate && e.kind === "overtime" ? round2(regularRate * 1.5) : regularRate && e.kind === "doubletime" ? round2(regularRate * 2) : null;
            const wrong = due != null && e.rate != null && e.rate < due - 0.005;
            return (
              <tr key={e.label} className={wrong ? "bg-owed-bg/70" : ""}>
                <td>{e.label}</td>
                <td className="text-right">{e.hours?.toFixed(2) ?? "–"}</td>
                <td className="text-right">
                  {wrong ? (
                    <>
                      <span className={`text-owed ${animate ? "hero-strike" : "line-through decoration-2"}`}>{e.rate?.toFixed(2)}</span>{" "}
                      <span className={`font-semibold text-ink ${animate ? "hero-rise" : ""}`}>{due?.toFixed(2)}</span>
                    </>
                  ) : (
                    (e.rate?.toFixed(2) ?? "–")
                  )}
                </td>
                <td className="text-right">{e.amount.toFixed(2)}</td>
              </tr>
            );
          })}
          <tr className="border-t border-dashed border-line font-semibold">
            <td colSpan={3}>Gross</td>
            <td className="text-right">{money(stub.gross)}</td>
          </tr>
          {!compact &&
            stub.deductions.map((d) => (
              <tr key={d.label} className="text-ink-soft">
                <td colSpan={3}>{d.label}</td>
                <td className="text-right">−{d.amount.toFixed(2)}</td>
              </tr>
            ))}
          {compact && (
            <tr className="text-ink-soft">
              <td colSpan={3}>Deductions</td>
              <td className="text-right">−{deductions.toFixed(2)}</td>
            </tr>
          )}
          <tr className="border-t border-dashed border-line font-semibold">
            <td colSpan={3}>Net pay</td>
            <td className="text-right">{money(stub.net)}</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-1 text-ink-soft">
        Sick leave available: {stub.sickBalanceHours != null ? `${stub.sickBalanceHours.toFixed(2)} h` : <span className="text-owed">[ missing ]</span>}
      </p>
    </figure>
  );
}
