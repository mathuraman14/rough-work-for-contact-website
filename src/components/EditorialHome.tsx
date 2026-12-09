import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Asterisk } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function EditorialHome({ contactTo = "/contact" }: { contactTo?: "/contact" | "/v2/contact" }) {
  return (
    <div className="min-h-screen bg-paper px-6 text-ink">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-ink/15 py-6">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/60 font-serif text-sm italic">AM</span>
            <span className="font-semibold">Aman Mathur</span>
          </Link>
          <ThemeToggle />
        </header>

        <main className="grid items-center gap-16 py-20 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <section>
            <p className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-rust">
              <span className="h-px w-6 bg-rust" /> A personal corner of the internet
            </p>
            <h1 className="mt-8 font-serif text-6xl leading-[0.95] tracking-tight sm:text-7xl xl:text-[5.5rem]">
              Good things<br /><span className="whitespace-nowrap">take a little{" "}
              <span className="relative inline-block italic text-forest">
                time
                <svg className="absolute -bottom-3 left-0 h-3 w-full" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 8 Q50 2 98 4" stroke="var(--rust)" strokeWidth="1.5" fill="none" />
                </svg>
              </span>
              .</span>
            </h1>
            <p className="mt-10 max-w-lg text-lg leading-loose text-ink/70">
              Hi, I'm Aman. I'm giving this little corner a proper makeover — a place for the things I build, the things I'm learning, and the ideas I don't want to lose.{" "}
              <strong className="text-ink">It's not quite ready yet.</strong>
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link to={contactTo} className="inline-flex items-center gap-6 bg-forest px-5 py-4 text-sm font-medium text-paper hover:opacity-90">
                Get in touch <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a href="https://github.com/mathuraman14" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 border-b border-ink/40 pb-1 text-sm hover:border-ink">
                A few things on GitHub <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </section>

          <aside className="relative mx-auto w-full max-w-md rotate-1 bg-note p-8 shadow-[8px_8px_0_color-mix(in_oklab,var(--ink)_8%,transparent)]">
            <span className="absolute -top-3 left-1/2 h-5 w-16 -translate-x-1/2 bg-rust/40" aria-hidden="true" />
            <p className="border-b border-ink/20 pb-4 text-xs uppercase tracking-[0.15em] text-ink/60">A small note · No. 01</p>
            <h2 className="mt-6 font-serif text-3xl text-forest">Currently under construction.</h2>
            <p className="mt-4 text-sm leading-relaxed text-ink/70">
              The layout is being reworked, old bits are being tidied up, and new ideas are finding their place. Nothing fancy to announce just yet — just work in progress.
            </p>
            <div className="mt-8 flex justify-between text-xs text-ink/70">
              <span>Website status</span><span>In the works</span>
            </div>
            <div className="mt-2 h-1 bg-ink/15"><div className="h-full w-1/3 bg-rust" /></div>
            <div className="mt-8 flex items-center justify-between">
              <span className="font-serif text-sm italic text-ink/60">More when it's ready.</span>
              <Asterisk className="h-5 w-5 text-rust" aria-hidden="true" />
            </div>
          </aside>
        </main>

        <footer className="flex justify-between border-t border-ink/15 py-6 text-xs text-ink/60">
          <span>© 2026 Aman Mathur</span>
          <span>Made slowly, with care.</span>
        </footer>
      </div>
    </div>
  );
}
