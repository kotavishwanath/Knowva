"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const N = 8;
const COLORS: Record<string, string> = {
  P: "#8b5cf6",
  Y: "#ffc93c",
  R: "#ff4f81",
  G: "#2fbf71",
  S: "#3a8dff",
  B: "#1f1640",
};
const COLOR_NAMES: Record<string, string> = { P: "Purple", Y: "Yellow", R: "Pink", G: "Green", S: "Blue", B: "Navy" };
const PALETTE = ["P", "Y", "R", "G", "S", "B", "."];

const CHALLENGES = [
  {
    name: "Butterfly",
    emoji: "🦋",
    rows: ["P......P", "PP....PP", "PPY..YPP", "PPPBBPPP", ".PPBBPP.", "PPYBBYPP", "PP.BB.PP", "P..BB..P"],
  },
  {
    name: "Heart",
    emoji: "❤️",
    rows: ["........", ".RR..RR.", "RRRRRRRR", "RYRRRRYR", ".RRRRRR.", "..RRRR..", "...RR...", "........"],
  },
  {
    name: "Space invader",
    emoji: "👾",
    rows: ["...GG...", "..GGGG..", ".GGYYGG.", "GG.GG.GG", "GGGGGGGG", "..G..G..", ".G.GG.G.", "G.G..G.G"],
  },
];

type Grid = string[][];

const empty = (): Grid => Array.from({ length: N }, () => Array(N).fill("."));
const leftHalf = (rows: string[]): Grid => rows.map((row) => row.split("").map((ch, c) => (c < N / 2 ? ch : ".")));

/** Explorers & Builders: paint one side, the mirror paints the other — or complete the reflection yourself. */
export function MirrorSymmetry({ lens }: { lens: AgeTier }) {
  const [mode, setMode] = useState<"challenge" | "free">("challenge");
  const [ci, setCi] = useState(0);
  const [grid, setGrid] = useState<Grid>(() => leftHalf(CHALLENGES[0].rows));
  const [color, setColor] = useState("P");
  const [lines, setLines] = useState<1 | 2>(1);
  const [checked, setChecked] = useState<Set<string> | null>(null);
  const [solved, setSolved] = useState<Set<number>>(new Set());
  const { celebrate } = useMastery();
  const report = useReportState();
  const builders = lens !== "explorers";
  const target = CHALLENGES[ci].rows;

  useEffect(() => {
    const painted = grid.flat().filter((x) => x !== ".").length;
    report(
      mode === "challenge"
        ? `Mirror challenge: complete the right half of the ${CHALLENGES[ci].name} so it mirrors the left half across the vertical line. ${painted} squares painted. ${checked ? `${checked.size} squares wrong at last check.` : "Not checked yet."}`
        : `Free mirror painting with ${lines} line(s) of symmetry. ${painted} squares painted.`,
    );
  }, [grid, mode, ci, checked, lines, report]);

  function paint(r: number, c: number) {
    setChecked(null);
    const next = grid.map((row) => [...row]);
    if (mode === "challenge") {
      if (c < N / 2) return; // left half is the given pattern
      next[r][c] = next[r][c] === color ? "." : color;
    } else {
      const value = next[r][c] === color ? "." : color;
      const cells: [number, number][] = [[r, c], [r, N - 1 - c]];
      if (lines === 2) cells.push([N - 1 - r, c], [N - 1 - r, N - 1 - c]);
      for (const [rr, cc] of cells) next[rr][cc] = value;
    }
    buzz(5);
    setGrid(next);
  }

  function check() {
    const wrong = new Set<string>();
    for (let r = 0; r < N; r++) {
      for (let c = N / 2; c < N; c++) if (grid[r][c] !== target[r][c]) wrong.add(`${r}:${c}`);
    }
    setChecked(wrong);
    if (wrong.size === 0 && !solved.has(ci)) {
      buzz([30, 30, 80]);
      const s = new Set(solved).add(ci);
      setSolved(s);
      if (s.size >= 2) celebrate("symmetry");
    }
  }

  function startChallenge(i: number) {
    setMode("challenge");
    setCi(i);
    setGrid(leftHalf(CHALLENGES[i].rows));
    setChecked(null);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="card space-y-4 p-5">
        <div className="flex flex-wrap gap-2">
          {CHALLENGES.map((ch, i) => (
            <button key={ch.name} type="button" onClick={() => startChallenge(i)} className={`rounded-full px-3 py-1 text-sm font-bold ${mode === "challenge" && ci === i ? "bg-ink text-white" : solved.has(i) ? "bg-leaf/20 text-leaf-ink" : "bg-cream"}`}>
              {solved.has(i) ? "✓ " : ""}{ch.emoji} {ch.name}
            </button>
          ))}
          <button type="button" onClick={() => { setMode("free"); setGrid(empty()); setChecked(null); }} className={`rounded-full px-3 py-1 text-sm font-bold ${mode === "free" ? "bg-ink text-white" : "bg-cream"}`}>
            🪞 Magic mirror
          </button>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-sm">
          <div className="grid h-full grid-cols-8 gap-0.5 rounded-2xl bg-ink/10 p-1">
            {grid.map((row, r) =>
              row.map((cell, c) => {
                const locked = mode === "challenge" && c < N / 2;
                const isWrong = checked?.has(`${r}:${c}`);
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => paint(r, c)}
                    aria-label={`Row ${r + 1}, column ${c + 1}`}
                    disabled={locked}
                    className={`rounded-[4px] transition ${isWrong ? "ring-2 ring-berry ring-offset-1" : ""} ${locked ? "cursor-default" : "hover:brightness-95"}`}
                    style={{ background: cell === "." ? (locked ? "#f1ece4" : "#ffffff") : COLORS[cell] }}
                  />
                );
              }),
            )}
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 rounded bg-grape/70" aria-hidden />
          {mode === "free" && lines === 2 && <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded bg-grape/70" aria-hidden />}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PALETTE.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setColor(p)}
              aria-pressed={color === p}
              aria-label={p === "." ? "Eraser" : COLOR_NAMES[p]}
              className={`grid size-9 place-items-center rounded-full border-2 ${color === p ? "border-ink ring-2 ring-ink/30" : "border-ink/15"}`}
              style={{ background: p === "." ? "#fff" : COLORS[p] }}
            >
              {p === "." ? "🧽" : ""}
            </button>
          ))}
        </div>
      </div>

      <div className="card space-y-4 p-5">
        {mode === "challenge" ? (
          <>
            <h3 className="font-display text-2xl font-bold">{CHALLENGES[ci].emoji} Finish the {CHALLENGES[ci].name.toLowerCase()}</h3>
            <p className="text-sm text-ink-soft">The purple line is a mirror. Paint the right side so it&apos;s the exact reflection of the left side.</p>
            <button type="button" onClick={check} className="btn btn-sun w-full">🪞 Check my reflection</button>
            {checked && (
              <p className={`animate-pop rounded-2xl p-3 font-semibold ${checked.size === 0 ? "bg-leaf/15 text-leaf-ink" : "bg-berry/10 text-berry"}`}>
                {checked.size === 0
                  ? "✨ Perfect mirror image! Every square is the same distance from the line as its twin."
                  : `${checked.size} square${checked.size > 1 ? "s" : ""} don't match yet (outlined). Count how far each one is from the line.`}
              </p>
            )}
            <p className="text-xs text-ink-soft">Solve 2 pictures to unlock mastery · {solved.size}/{CHALLENGES.length}</p>
          </>
        ) : (
          <>
            <h3 className="font-display text-2xl font-bold">🪞 Magic mirror</h3>
            <p className="text-sm text-ink-soft">Paint anywhere — the mirror copies it. Can you make a pattern like a snowflake or a honeycomb?</p>
            {builders && (
              <div className="grid grid-cols-2 gap-2">
                {([1, 2] as const).map((n) => (
                  <button key={n} type="button" aria-pressed={lines === n} onClick={() => setLines(n)} className={`rounded-xl py-2 text-sm font-bold ${lines === n ? "bg-ink text-white" : "bg-cream"}`}>
                    {n} line{n > 1 ? "s" : ""} of symmetry
                  </button>
                ))}
              </div>
            )}
            <button type="button" onClick={() => setGrid(empty())} className="btn btn-ghost w-full py-2 text-base">Clear</button>
          </>
        )}
        {builders && (
          <p className="rounded-2xl bg-ink p-3 font-mono text-xs text-white">
            Mirror rule: square in column c → column {N - 1} − c{mode === "free" && lines === 2 ? `; row r → row ${N - 1} − r` : ""}
          </p>
        )}
      </div>
    </div>
  );
}
