import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site";
import { ExampleDashboard } from "./ExampleDashboard";

export const metadata: Metadata = {
  title: "Example dashboard: Paycheck Guard",
  description: "What Paycheck Guard shows on payday: Maria, a prep cook in Los Angeles, and the $103.67 her paystub may be missing.",
};

export default function ExamplePage() {
  return (
    <>
      <SiteHeader />
      <div className="border-b border-line bg-mark/45">
        <p className="mx-auto max-w-6xl px-5 py-2.5 text-[0.95rem]">
          An example with made-up data: Maria, a prep cook in Los Angeles, on payday. The buttons and AI features work, and
          nothing is saved.
        </p>
      </div>
      <main className="flex-1">
        <ExampleDashboard />
      </main>
      <SiteFooter />
    </>
  );
}
