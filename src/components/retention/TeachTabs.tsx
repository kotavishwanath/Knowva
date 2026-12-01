import Link from "next/link";

/** Switches between the two halves of the Teach Bloop section. */
export function TeachTabs({ active }: { active: "teach" | "languages" }) {
  const tab = (href: string, id: "teach" | "languages", label: string, sub: string) => (
    <Link
      href={href}
      aria-current={active === id ? "page" : undefined}
      className={`flex-1 rounded-2xl px-4 py-3 text-center transition ${active === id ? "bg-ink text-white shadow" : "bg-paper hover:bg-sun/30"}`}
    >
      <span className="block font-display text-lg font-semibold">{label}</span>
      <span className={`block text-xs ${active === id ? "text-white/75" : "text-ink-soft"}`}>{sub}</span>
    </Link>
  );
  return (
    <nav className="flex gap-2 rounded-3xl bg-cream p-1.5" aria-label="Teach Bloop modes">
      {tab("/play/teach", "teach", "👾 Teach Bloop", "Explain an idea in your words")}
      {tab("/play/teach/languages", "languages", "🗣️ Language Quest", "German · Spanish · Italian · English")}
    </nav>
  );
}
