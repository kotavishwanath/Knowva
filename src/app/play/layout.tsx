import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Logo } from "@/components/site/Logo";
import { MasteryProvider } from "@/components/play/MasteryProvider";
import { LearnerBadge } from "@/components/play/LearnerBadge";

const NAV = [
  { href: "/play", label: "Worlds", emoji: "🗺️" },
  { href: "/play/review", label: "Daily 60", emoji: "⏰" },
  { href: "/play/teach", label: "Teach Bloop", emoji: "👾" },
  { href: "/play/snap", label: "Snap & Ask", emoji: "📸" },
  { href: "/parents", label: "Parents", emoji: "👪" },
];

export default function PlayLayout({ children }: { children: ReactNode }) {
  return (
    <MasteryProvider>
      <header className="sticky top-0 z-30 border-b-2 border-ink/10 bg-cream/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <Logo href="/play" />
          <nav className="order-3 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto sm:flex-1 sm:justify-center" aria-label="Play">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="whitespace-nowrap rounded-xl px-3 py-2 text-sm font-bold text-ink-soft transition hover:bg-paper hover:text-ink"
              >
                <span aria-hidden>{n.emoji}</span> {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto">
            <Suspense fallback={<div className="h-10 w-40 animate-pulse rounded-2xl bg-ink/10" />}>
              <LearnerBadge />
            </Suspense>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
    </MasteryProvider>
  );
}
