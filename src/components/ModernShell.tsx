import { Link } from "@tanstack/react-router";
import { ThemeToggle } from "./ThemeToggle";

export function ModernShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="theme-earthy min-h-screen bg-page pb-12 text-foreground">
      <header className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-5">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-foreground/60 font-serif text-sm italic">AM</span>
          <span className="truncate text-lg font-semibold">Aman Mathur</span>
        </Link>
        <nav className="flex shrink-0 items-center gap-4">
          <ThemeToggle />
          <Link to="/contact" className="text-sm font-medium text-muted-foreground hover:text-foreground" activeProps={{ className: "text-primary" }}>Contact</Link>
        </nav>
      </header>
      <div className="px-4">{children}</div>
    </div>
  );
}
