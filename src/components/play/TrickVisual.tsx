import type { TrickVisual } from "@/lib/tricks";

/** Small maths visuals used by trick examples, practice questions and the trick video. */
export function TrickVisualView({ v, reveal = true }: { v: TrickVisual; reveal?: boolean }) {
  if (v.kind === "dots") {
    return (
      <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-cream p-3" aria-hidden>
        <span className="flex flex-wrap gap-1">{Array.from({ length: v.a }, (_, i) => <span key={i} className="size-6 rounded-full bg-sky" />)}</span>
        <span className="text-2xl font-bold">+</span>
        <span className="flex flex-wrap gap-1">{Array.from({ length: v.b }, (_, i) => <span key={i} className="size-6 rounded-full bg-sun" />)}</span>
      </div>
    );
  }
  if (v.kind === "ten-frame") {
    const fill = 10 - v.a;
    const rest = v.b - fill;
    const frame = (cells: ("a" | "b" | null)[], key: string) => (
      <div key={key} className="grid grid-cols-5 gap-1 rounded-xl border-2 border-ink/20 bg-paper p-1.5">
        {cells.map((c, i) => (
          <span key={i} className={`grid size-7 place-items-center rounded-md border border-ink/10 ${c === "a" ? "bg-sky" : c === "b" ? "bg-sun" : ""}`}>
            {c && <span className="size-4 rounded-full bg-white/50" />}
          </span>
        ))}
      </div>
    );
    const first = Array.from({ length: 10 }, (_, i) => (i < v.a ? "a" : i < v.a + fill ? "b" : null) as "a" | "b" | null);
    const second = Array.from({ length: 10 }, (_, i) => (i < rest ? "b" : null) as "b" | null);
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-cream p-3 text-ink" aria-hidden>
        {frame(first, "f1")}
        {frame(second, "f2")}
        <span className="text-sm font-semibold">= 10 + {reveal ? rest : "?"}</span>
      </div>
    );
  }
  if (v.kind === "fingers") {
    return (
      <div className="flex items-end justify-center gap-1 rounded-2xl bg-cream p-3 text-ink sm:gap-1.5" aria-hidden>
        {Array.from({ length: 10 }, (_, i) => {
          const folded = i + 1 === v.n;
          return (
            <div key={i} className={`flex min-w-0 max-w-5 flex-1 flex-col items-center gap-1 ${i === 4 ? "mr-2 sm:mr-3" : ""}`}>
              <span className={`w-full rounded-t-full transition-all ${folded ? "h-5 bg-ink/20" : i + 1 < v.n ? "h-12 bg-sky sm:h-14" : "h-12 bg-sun sm:h-14"}`} />
              <span className="text-[10px] font-bold text-ink-soft">{i + 1}</span>
            </div>
          );
        })}
        <span className="ml-2 shrink-0 self-center font-mono text-lg font-bold sm:ml-3">
          {reveal ? (
            <>
              <span className="text-sky-ink">{v.n - 1}</span>
              <span className="text-tangerine-ink">{10 - v.n}</span>
            </>
          ) : (
            "??"
          )}
        </span>
      </div>
    );
  }
  if (v.kind === "dice") {
    const spots = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]][v.n - 1] ?? [];
    return (
      <div className="flex justify-center rounded-2xl bg-cream p-3" aria-hidden>
        <div className="grid size-28 grid-cols-3 grid-rows-3 place-items-center rounded-2xl border-4 border-ink/80 bg-paper p-2 shadow-[0_4px_0_0_rgb(31_22_64/0.25)]">
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className={`size-5 rounded-full ${spots.includes(i) ? "bg-ink" : ""}`} />
          ))}
        </div>
      </div>
    );
  }
  const t = Math.floor(v.n / 10);
  const o = v.n % 10;
  return (
    <div className="flex items-center justify-center gap-2 rounded-2xl bg-cream p-3 font-mono text-3xl font-bold text-ink" aria-hidden>
      <span className="rounded-xl bg-sky/30 px-3 py-1">{t}</span>
      <span className="rounded-xl bg-sun/50 px-3 py-1 text-xl">
        {t}+{o}
      </span>
      <span className="rounded-xl bg-sky/30 px-3 py-1">{o}</span>
    </div>
  );
}
