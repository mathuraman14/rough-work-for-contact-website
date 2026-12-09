import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Hammer } from "lucide-react";
import { ModernShell } from "@/components/ModernShell";
import { WaveCard } from "@/components/SiteHeader";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Aman Mathur — Good things take a little time" }, { name: "description", content: "A personal corner of the internet, currently under construction." }] }),
  component: Home,
});

function Home() {
  return (
    <ModernShell>
      <div className="mx-auto max-w-3xl">
        <WaveCard>
          <div className="flex flex-col items-center px-6 pb-12 pt-10 text-center sm:px-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[image:var(--gradient-icon)] text-primary-foreground">
              <Hammer className="h-8 w-8" />
            </div>
            <p className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-rust">A personal corner of the internet</p>
            <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">Good things take a little <span className="italic text-primary">time</span>.</h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">
              Hi, I'm Aman. I'm giving this little corner a proper makeover — a place for the things I build, the things I'm learning, and the ideas I don't want to lose. <strong className="text-foreground">It's not quite ready yet.</strong>
            </p>
            <div className="mt-8 w-full max-w-sm">
              <div className="flex justify-between text-xs text-muted-foreground"><span>Website status</span><span>In the works</span></div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full w-1/3 rounded-full bg-rust" /></div>
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/v2/contact" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90">Get in touch <ArrowUpRight className="h-4 w-4" /></Link>
              <a href="https://github.com/mathuraman14" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-border px-5 py-3 text-sm font-semibold hover:bg-muted">GitHub <ArrowUpRight className="h-4 w-4" /></a>
            </div>
          </div>
        </WaveCard>
      </div>
    </ModernShell>
  );
}
