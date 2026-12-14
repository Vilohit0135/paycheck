import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site";
import { CheckFlow } from "./CheckFlow";

export const metadata: Metadata = {
  title: "Check your paycheck: Paycheck Guard",
  description: "Pick your workplace on the map, add your position, then connect payroll or add a paystub and your hours. AI reads them; the rule engine checks them against California wage law.",
};

export default function CheckPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <CheckFlow />
      </main>
      <SiteFooter />
    </>
  );
}
