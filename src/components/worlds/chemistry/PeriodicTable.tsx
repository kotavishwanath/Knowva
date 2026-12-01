"use client";

import { useMemo, useState } from "react";
import {
  CATEGORY_INFO,
  ELEMENT_LIST,
  MAX_ELEMENTS,
  tablePosition,
  type Category,
  type ElementInfo,
  type ElementSymbol,
} from "@/lib/chemistry/elements";

export function handLabel(el: ElementInfo): string {
  switch (el.kind) {
    case "giver":
      return `+${el.hands}`;
    case "taker":
      return `−${el.hands}`;
    case "sharer":
      return `⇄${el.hands}`;
    case "noble":
      return "full";
    default:
      return "?";
  }
}

function describeHands(el: ElementInfo): string {
  switch (el.kind) {
    case "giver":
      return `${el.hands} spare hand${el.hands > 1 ? "s" : ""} to give away`;
    case "taker":
      return `${el.hands} empty hand${el.hands > 1 ? "s" : ""} to fill`;
    case "sharer":
      return `${el.hands} hand${el.hands > 1 ? "s" : ""} to share`;
    case "noble":
      return "hands already full — very unreactive";
    default:
      return "too short-lived to have known chemistry";
  }
}

/** The full 118-element periodic table as a tappable / draggable workbench. */
export function PeriodicTable({ dome, onAdd }: { dome: readonly ElementSymbol[]; onAdd: (s: ElementSymbol) => void }) {
  const [query, setQuery] = useState("");
  const [spot, setSpot] = useState<ElementInfo>(ELEMENT_LIST[0]);
  const [focusCat, setFocusCat] = useState<Category | null>(null);

  const q = query.trim().toLowerCase();
  const matches = useMemo(
    () =>
      new Set(
        ELEMENT_LIST.filter(
          (e) =>
            (!q || e.name.toLowerCase().startsWith(q) || e.symbol.toLowerCase() === q || String(e.number) === q) &&
            (!focusCat || e.category === focusCat),
        ).map((e) => e.symbol),
      ),
    [q, focusCat],
  );
  const full = dome.length >= MAX_ELEMENTS;

  function pick(el: ElementInfo) {
    setSpot(el);
    onAdd(el.symbol);
  }

  return (
    <div className="card space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold">Periodic workbench · all 118 elements</h2>
          <p className="text-xs text-ink-soft">Tap or drag up to {MAX_ELEMENTS} atoms into the dome — tap one twice to add two (e.g. Si + O + O = SiO₂) · {dome.length}/{MAX_ELEMENTS}{full ? " (full — tap an atom in the dome to remove it)" : ""}</p>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            const only = ELEMENT_LIST.filter((el) => matches.has(el.symbol));
            if (only.length === 1) {
              pick(only[0]);
              setQuery("");
            }
          }}
          placeholder="🔎 Find an element (e.g. gold, Fe, 92)"
          aria-label="Find an element"
          className="w-full rounded-2xl border-2 border-ink/10 bg-cream px-3 py-2 text-sm outline-none focus:border-grape sm:w-72"
        />
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="grid min-w-[780px] grid-cols-18 gap-1" style={{ gridTemplateRows: "repeat(7, auto) 0.6rem auto auto" }}>
          {ELEMENT_LIST.map((el) => {
            const { column, row } = tablePosition(el);
            const inDome = dome.filter((s) => s === el.symbol).length;
            const dim = !matches.has(el.symbol);
            return (
              <button
                key={el.symbol}
                type="button"
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/plain", el.symbol)}
                onClick={() => pick(el)}
                onMouseEnter={() => setSpot(el)}
                onFocus={() => setSpot(el)}
                disabled={full}
                title={`${el.name} (${el.number}) — ${el.personality}`}
                aria-label={`${el.name}, ${el.number}${inDome ? `, ${inDome} in the dome` : ""}`}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-lg border text-ink transition hover:z-10 hover:scale-110 hover:shadow-md disabled:cursor-not-allowed ${inDome ? "border-2 border-ink" : "border-ink/15"} ${dim ? "opacity-20" : ""}`}
                style={{ gridColumn: column, gridRow: row, background: `${CATEGORY_INFO[el.category].color}55` }}
              >
                <span className="absolute left-0.5 top-0 text-[8px] font-bold text-ink-soft">{el.number}</span>
                {el.radioactive && <span className="absolute right-0.5 top-0 text-[8px]" aria-hidden>☢</span>}
                {inDome > 0 && <span className="absolute -right-1 -top-1 z-10 grid size-4 place-items-center rounded-full bg-ink text-[9px] font-bold text-white" aria-hidden>{inDome}</span>}
                <span className="font-display text-[13px] font-bold leading-none lg:text-base">{el.symbol}</span>
                <span className="text-[8px] font-bold leading-tight">{handLabel(el)}</span>
              </button>
            );
          })}
          <div className="grid place-items-center rounded-lg border border-dashed border-ink/20 text-[9px] font-bold text-ink-soft" style={{ gridColumn: 3, gridRow: 6, background: `${CATEGORY_INFO.lanthanide.color}33` }}>
            57–71
          </div>
          <div className="grid place-items-center rounded-lg border border-dashed border-ink/20 text-[9px] font-bold text-ink-soft" style={{ gridColumn: 3, gridRow: 7, background: `${CATEGORY_INFO.actinide.color}33` }}>
            89–103
          </div>

          {/* Spotlight sits in the empty space above the transition metals */}
          <div className="flex items-center gap-3 rounded-xl bg-cream px-3 py-1" style={{ gridColumn: "3 / span 10", gridRow: "1 / span 3" }} aria-live="polite">
            <div className="grid size-16 shrink-0 place-items-center rounded-xl border-2 border-ink/20" style={{ background: `${CATEGORY_INFO[spot.category].color}66` }}>
              <span className="text-[10px] font-bold leading-none">{spot.number}</span>
              <span className="font-display text-2xl font-bold leading-none">{spot.symbol}</span>
            </div>
            <div className="min-w-0 text-xs">
              <p className="font-display text-base font-semibold">
                {spot.name} {spot.radioactive && <span title="Radioactive">☢️</span>}
              </p>
              <p className="text-ink-soft">
                {CATEGORY_INFO[spot.category].label} · {describeHands(spot)}
              </p>
              <p className="mt-0.5 line-clamp-2">{spot.personality}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(CATEGORY_INFO) as Category[]).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFocusCat((f) => (f === c ? null : c))}
            aria-pressed={focusCat === c}
            className={`chip text-xs ${focusCat === c ? "ring-2 ring-ink" : ""}`}
            style={{ background: `${CATEGORY_INFO[c].color}55` }}
          >
            {CATEGORY_INFO[c].label}
          </button>
        ))}
        <span className="chip bg-paper text-xs ring-1 ring-ink/10">☢ radioactive</span>
      </div>
      <ul className="flex flex-wrap gap-3 text-xs text-ink-soft">
        <li><span className="mr-1 inline-block size-3 rounded-full border-2 border-ink bg-sun align-middle" />+ spare hands (givers)</li>
        <li><span className="mr-1 inline-block size-3 rounded-full border-2 border-dashed border-ink bg-white align-middle" />− empty hands (takers)</li>
        <li><span className="mr-1 inline-block size-3 rounded-full border-2 border-ink bg-linear-to-b from-white to-sun align-middle" />⇄ sharers</li>
        <li>“full” = noble gas · “?” = lab-made, vanishes in seconds</li>
      </ul>
    </div>
  );
}
