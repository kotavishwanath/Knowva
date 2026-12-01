"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/play", label: "Worlds", short: "Worlds", emoji: "🗺️" },
  { href: "/play/review", label: "Daily 60", short: "Daily 60", emoji: "⏰" },
  { href: "/play/teach", label: "Teach Bloop", short: "Teach", emoji: "👾" },
  { href: "/play/snap", label: "Snap & Ask", short: "Snap", emoji: "📸" },
  { href: "/parents", label: "Parents", short: "Parents", emoji: "👪" },
];

function isActive(path: string, href: string) {
  if (href === "/play") return path === "/play" || /^\/play\/(maths|physics|chemistry)/.test(path);
  return path === href || path.startsWith(`${href}/`);
}

function NavLinks({ path, variant }: { path: string; variant: "top" | "bottom" }) {
  if (variant === "top") {
    return (
      // Tablet & desktop: inline in the top bar
      <nav className="hidden flex-1 justify-center gap-1 lg:flex" aria-label="Play">
        {NAV.map((n) => {
          const active = isActive(path, n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm font-bold transition ${active ? "bg-paper text-ink ring-2 ring-ink/10" : "text-ink-soft hover:bg-paper hover:text-ink"}`}
            >
              <span aria-hidden>{n.emoji}</span> {n.label}
            </Link>
          );
        })}
      </nav>
    );
  }
  return (
    // Phones & tablets: thumb-friendly tab bar fixed to the bottom of the screen (rendered outside the blurred header,
    // whose backdrop-filter would otherwise trap `position: fixed`).
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink/10 bg-cream/95 backdrop-blur lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Play"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {NAV.map((n) => {
          const active = isActive(path, n.href);
          return (
            <li key={n.href}>
              <Link
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 px-1 pb-2 pt-2.5 text-[11px] font-bold leading-none transition ${active ? "text-ink" : "text-ink-soft"}`}
              >
                <span aria-hidden className={`grid h-8 w-12 place-items-center rounded-full text-xl transition ${active ? "bg-sun/60" : ""}`}>
                  {n.emoji}
                </span>
                {n.short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function PlayNav({ variant }: { variant: "top" | "bottom" }) {
  return <NavLinks path={usePathname()} variant={variant} />;
}

/** Shown while the current path is resolving. */
export function PlayNavFallback({ variant }: { variant: "top" | "bottom" }) {
  return <NavLinks path="" variant={variant} />;
}
