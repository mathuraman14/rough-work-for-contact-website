import { Link } from "@tanstack/react-router";
import { ThemeToggle } from "./ThemeToggle";

export function CloudLogo({ className = "h-9 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 32" className={className} aria-hidden="true">
      <path className="fill-brand-orange" d="M46 30H6a6 6 0 0 1 1-11.9 9 9 0 0 1 12-6.6A13 13 0 0 1 44 14a8 8 0 0 1 2 16Z" />
      <path className="fill-brand-orange opacity-70" d="M50 30h8a5 5 0 0 0-3-9.5A8 8 0 0 0 47 16a10 10 0 0 1 3 14Z" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-5">
      <Link to="/" className="flex min-w-0 items-center gap-3">
        <CloudLogo className="h-9 w-auto shrink-0" />
        <span className="text-2xl font-bold text-foreground sm:text-3xl">
          Cloudflare Form{" "}
          <span className="text-base font-semibold sm:text-xl">(Custom – Powered by Cloudflare)</span>
        </span>
      </Link>
      <nav className="flex items-center gap-3">
        <ThemeToggle />
        <Link to="/contact" className="text-sm font-medium text-muted-foreground hover:text-foreground" activeProps={{ className: "text-primary" }}>
          Contact
        </Link>
        <span className="rounded-xl border border-success-ink/30 bg-success-soft px-4 py-2 text-sm font-semibold text-success-ink">
          Self-hosted • Full control
        </span>
      </nav>
    </header>
  );
}

export function WaveCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-3xl bg-card shadow-[var(--shadow-card)]">
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-56 w-full" viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="wg" x1="0" x2="1">
            <stop offset="0" stopColor="var(--wave-a)" />
            <stop offset="1" stopColor="var(--wave-b)" />
          </linearGradient>
        </defs>
        <rect width="1000" height="220" fill="var(--page)" />
        <path d="M0 0h1000v110C800 40 600 60 450 90 250 130 120 90 0 150Z" fill="url(#wg)" opacity="0.9" />
        <path d="M0 150C150 70 300 100 500 80S850 60 1000 150V0H0Z" fill="url(#wg)" opacity="0.4" />
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
}
