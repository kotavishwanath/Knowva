import Link from "next/link";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t-2 border-ink/10 bg-paper/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Logo />
          <p className="max-w-sm text-sm text-ink-soft">
            Play → Observe → Connect → Master. Built for curious kids aged 2–16 across the UK, US, Australia and India.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold" aria-label="Footer">
          <Link href="/play" className="hover:underline">Play</Link>
          <Link href="/parents" className="hover:underline">For parents</Link>
          <Link href="/start" className="hover:underline">Get started</Link>
        </nav>
      </div>
    </footer>
  );
}
