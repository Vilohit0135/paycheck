import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "quiet" | "light" | "outlineLight";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-[#1b3a2f] border border-ink",
  secondary: "bg-card text-ink border border-line hover:border-ink-soft",
  quiet: "text-ink underline underline-offset-4 decoration-line hover:decoration-ink px-0!",
  light: "bg-mark text-ink border border-mark hover:bg-[#bdea4c]",
  outlineLight: "border border-white/40 text-white hover:bg-white/10",
};

export function buttonClass(variant: Variant = "primary", size: "md" | "sm" = "md") {
  return [
    "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
    size === "md" ? "px-5 py-3 text-[0.95rem]" : "px-3.5 py-2 text-sm",
    VARIANTS[variant],
  ].join(" ");
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: "md" | "sm" }) {
  return <Link className={`${buttonClass(variant, size)} ${className}`} {...props} />;
}

export function ShieldIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className}>
      <path d="M12 2.5 4 5.5v6c0 5 3.4 8.9 8 10 4.6-1.1 8-5 8-10v-6z" fill="currentColor" />
      <path d="M8.2 12.2l2.6 2.6 5-5.2" fill="none" stroke="#cdf564" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2 whitespace-nowrap font-display text-[1.3rem] font-bold tracking-tight text-ink">
      <ShieldIcon className="size-7 text-ink" />
      Paycheck Guard
    </Link>
  );
}

export function SiteHeader({ right }: { right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
        <Wordmark />
        <nav className="flex items-center gap-3 text-[0.95rem] sm:gap-5">
          {right ?? (
            <>
              <Link href="/#ai" className="hidden text-ink-soft hover:text-ink lg:inline">
                The AI
              </Link>
              <Link href="/#how" className="hidden text-ink-soft hover:text-ink lg:inline">
                How it works
              </Link>
              <Link href="/example" className="hidden text-ink-soft hover:text-ink md:inline">
                Example dashboard
              </Link>
              <ButtonLink
                href="/pitch"
                size="sm"
                variant="light"
                className="whitespace-nowrap shadow-[0_0_0_4px_rgba(205,245,100,0.45)]"
              >
                <svg aria-hidden viewBox="0 0 16 16" className="size-4">
                  <path d="M2 13.5l4-4 3 3 5-6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M10.5 6h3.5v3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="sm:hidden">Pitch</span>
                <span className="hidden sm:inline">Investor pitch</span>
              </ButtonLink>
              <ButtonLink href="/check" size="sm" className="whitespace-nowrap">
                <span className="sm:hidden">Try it</span>
                <span className="hidden sm:inline">Check my paycheck</span>
              </ButtonLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-ink-soft md:flex-row md:justify-between">
        <p className="max-w-3xl">
          Paycheck Guard gives information, not legal advice. Results are possible underpayments for you to check, based on
          your own records and California rules researched in December 2026, which are still being verified against
          official sources. For legal advice, talk to a worker center, legal aid or a licensed employment lawyer.
        </p>
        <p className="shrink-0">Proof of concept. Example data is made up.</p>
      </div>
    </footer>
  );
}
