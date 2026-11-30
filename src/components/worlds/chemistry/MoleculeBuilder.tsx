"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ELEMENTS } from "@/lib/chemistry/elements";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const PALETTE = {
  H: { valence: 1, outer: 1 },
  C: { valence: 4, outer: 4 },
  N: { valence: 3, outer: 5 },
  O: { valence: 2, outer: 6 },
  F: { valence: 1, outer: 7 },
  Cl: { valence: 1, outer: 7 },
  S: { valence: 2, outer: 6 },
} as const;
type Sym = keyof typeof PALETTE;

const TARGETS: { id: string; name: string; label: string; counts: Partial<Record<Sym, number>> }[] = [
  { id: "water", name: "Water", label: "H₂O", counts: { H: 2, O: 1 } },
  { id: "co2", name: "Carbon dioxide", label: "CO₂", counts: { C: 1, O: 2 } },
  { id: "methane", name: "Methane", label: "CH₄", counts: { C: 1, H: 4 } },
  { id: "ammonia", name: "Ammonia", label: "NH₃", counts: { N: 1, H: 3 } },
  { id: "nitrogen", name: "Nitrogen gas", label: "N₂", counts: { N: 2 } },
  { id: "ethene", name: "Ethene (makes plastic bags)", label: "C₂H₄", counts: { C: 2, H: 4 } },
];

interface Atom {
  id: number;
  el: Sym;
  x: number;
  y: number;
}
interface Bond {
  a: number;
  b: number;
  order: number;
}
type Mode = { kind: "add"; el: Sym } | { kind: "bond" } | { kind: "erase" };

const W = 480;
const H = 320;
const R = 22;

function used(id: number, bonds: Bond[]) {
  return bonds.reduce((s, b) => s + (b.a === id || b.b === id ? b.order : 0), 0);
}

const SHAPES: Record<string, { name: string; angle: string }> = {
  "2-0": { name: "Linear", angle: "180°" },
  "3-0": { name: "Trigonal planar", angle: "120°" },
  "3-1": { name: "Bent", angle: "≈118°" },
  "4-0": { name: "Tetrahedral", angle: "109.5°" },
  "4-1": { name: "Trigonal pyramidal", angle: "≈107°" },
  "4-2": { name: "Bent", angle: "≈104.5°" },
};

const DIRS: Record<number, [number, number, number][]> = {
  2: [[1, 0, 0], [-1, 0, 0]],
  3: [[1, 0, 0], [-0.5, 0.866, 0], [-0.5, -0.866, 0]],
  4: [[0, -1, 0], [0.943, 0.333, 0], [-0.471, 0.333, 0.816], [-0.471, 0.333, -0.816]],
};

/** Masters lens: build molecules bond by bond, then see their VSEPR shape in 3-D. */
export function MoleculeBuilder() {
  const [atoms, setAtoms] = useState<Atom[]>([]);
  const [bonds, setBonds] = useState<Bond[]>([]);
  const [mode, setMode] = useState<Mode>({ kind: "add", el: "C" });
  const [selected, setSelected] = useState<number | null>(null);
  const [ti, setTi] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [built, setBuilt] = useState<Set<string>>(new Set());
  const [shape, setShape] = useState<null | { centre: Sym; neighbours: Sym[]; lone: number; key: string }>(null);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ id: number; moved: boolean; sx: number; sy: number } | null>(null);
  const nextId = useRef(1);
  const { celebrate } = useMastery();
  const report = useReportState();
  const target = TARGETS[ti];

  useEffect(() => {
    report(
      `Molecule builder. Target: ${target.name} (${target.label}). Atoms: ${atoms.map((a) => `${a.el}${a.id}`).join(", ") || "none"}. Bonds: ${bonds.map((b) => `${b.a}-${b.b}×${b.order}`).join(", ") || "none"}. ${feedback ? `Last check: ${feedback.text}` : ""}`,
    );
  }, [target, atoms, bonds, feedback, report]);

  function toSvg(e: { clientX: number; clientY: number }) {
    const el = svg.current;
    if (!el) return { x: 0, y: 0 };
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(el.getScreenCTM()?.inverse());
    return { x: Math.max(R, Math.min(W - R, pt.x)), y: Math.max(R, Math.min(H - R, pt.y)) };
  }

  function clearCheck() {
    setFeedback(null);
    setShape(null);
  }

  function onBackground(e: ReactPointerEvent<SVGRectElement>) {
    if (mode.kind !== "add") {
      setSelected(null);
      return;
    }
    const p = toSvg(e);
    setAtoms((a) => [...a, { id: nextId.current++, el: mode.el, ...p }]);
    clearCheck();
    buzz(8);
  }

  function clickAtom(id: number) {
    clearCheck();
    if (mode.kind === "erase") {
      setAtoms((a) => a.filter((x) => x.id !== id));
      setBonds((b) => b.filter((x) => x.a !== id && x.b !== id));
      return;
    }
    if (selected === null || selected === id) {
      setSelected(selected === id ? null : id);
      return;
    }
    const [a, b] = [selected, id];
    setBonds((bs) => {
      const existing = bs.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
      if (!existing) return [...bs, { a, b, order: 1 }];
      if (existing.order >= 3) return bs.filter((x) => x !== existing);
      return bs.map((x) => (x === existing ? { ...x, order: x.order + 1 } : x));
    });
    setSelected(null);
    buzz(10);
  }

  function onAtomDown(e: ReactPointerEvent<SVGGElement>, id: number) {
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    drag.current = { id, moved: false, sx: e.clientX, sy: e.clientY };
  }

  function onMove(e: ReactPointerEvent<SVGSVGElement>) {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
    d.moved = true;
    const p = toSvg(e);
    setAtoms((a) => a.map((x) => (x.id === d.id ? { ...x, ...p } : x)));
  }

  function onUp() {
    const d = drag.current;
    drag.current = null;
    if (d && !d.moved) clickAtom(d.id);
  }

  function check() {
    if (atoms.length === 0) return;
    const over = atoms.find((a) => used(a.id, bonds) > PALETTE[a.el].valence);
    const under = atoms.filter((a) => used(a.id, bonds) < PALETTE[a.el].valence);
    // connectivity
    const seen = new Set<number>([atoms[0].id]);
    const queue = [atoms[0].id];
    while (queue.length) {
      const cur = queue.shift()!;
      for (const b of bonds) {
        const other = b.a === cur ? b.b : b.b === cur ? b.a : null;
        if (other !== null && !seen.has(other)) {
          seen.add(other);
          queue.push(other);
        }
      }
    }
    const counts: Partial<Record<Sym, number>> = {};
    for (const a of atoms) counts[a.el] = (counts[a.el] ?? 0) + 1;
    const matches =
      Object.keys({ ...counts, ...target.counts }).every((k) => counts[k as Sym] === target.counts[k as Sym]);

    if (over) return setFeedback({ ok: false, text: `${ELEMENTS[over.el].name} has too many bonds — it only has ${PALETTE[over.el].valence} hand${PALETTE[over.el].valence > 1 ? "s" : ""}.` });
    if (under.length) return setFeedback({ ok: false, text: `${under.length} atom${under.length > 1 ? "s" : ""} still ha${under.length > 1 ? "ve" : "s"} empty hands (orange dots). Could two atoms share more than one pair?` });
    if (seen.size !== atoms.length) return setFeedback({ ok: false, text: "Some atoms aren't joined to the rest — a molecule must be one connected piece." });
    if (!matches) return setFeedback({ ok: false, text: "That's a real, happy molecule — but not the one we're after. Check the atom counts!" });

    // VSEPR around the most-connected atom
    const deg = (id: number) => bonds.filter((b) => b.a === id || b.b === id).length;
    const centre = [...atoms].sort((a, b) => deg(b.id) - deg(a.id))[0];
    const neighbours = bonds.filter((b) => b.a === centre.id || b.b === centre.id).map((b) => atoms.find((x) => x.id === (b.a === centre.id ? b.b : b.a))!.el);
    const lone = (PALETTE[centre.el].outer - used(centre.id, bonds)) / 2;
    const key = `${neighbours.length + lone}-${lone}`;
    setShape({ centre: centre.el, neighbours, lone, key });
    setFeedback({ ok: true, text: `🎉 ${target.name} built! Every hand is held.` });
    buzz([20, 30, 60]);
    if (!built.has(target.id)) {
      const s = new Set(built).add(target.id);
      setBuilt(s);
      if (s.size >= 3) celebrate("molecular-shapes");
    }
  }

  function reset() {
    setAtoms([]);
    setBonds([]);
    setSelected(null);
    clearCheck();
  }

  const shapeInfo = shape ? (atoms.length === 2 ? { name: "Linear (diatomic)", angle: "—" } : SHAPES[shape.key]) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div className="card space-y-3 p-5">
        <div className="flex flex-wrap gap-2">
          {TARGETS.map((t, i) => (
            <button key={t.id} type="button" onClick={() => { setTi(i); reset(); }} className={`rounded-full px-3 py-1 text-sm font-bold ${i === ti ? "bg-ink text-white" : built.has(t.id) ? "bg-leaf/20 text-leaf-ink" : "bg-cream"}`}>
              {built.has(t.id) ? "✓ " : ""}{t.label}
            </button>
          ))}
        </div>
        <p className="font-display text-lg font-semibold">Build: {target.name} <span className="font-mono">{target.label}</span></p>

        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(PALETTE) as Sym[]).map((s) => (
            <button key={s} type="button" aria-pressed={mode.kind === "add" && mode.el === s} onClick={() => { setMode({ kind: "add", el: s }); setSelected(null); }} className={`grid size-10 place-items-center rounded-full border-2 font-display font-bold ${mode.kind === "add" && mode.el === s ? "border-ink ring-2 ring-ink/30" : "border-ink/15"}`} style={{ background: `${ELEMENTS[s].color}55` }} title={`Add ${ELEMENTS[s].name} (${PALETTE[s].valence} hand${PALETTE[s].valence > 1 ? "s" : ""})`}>
              {s}
            </button>
          ))}
          <span className="mx-1 h-8 w-px bg-ink/10" />
          <button type="button" aria-pressed={mode.kind === "bond"} onClick={() => setMode({ kind: "bond" })} className={`rounded-xl px-3 py-2 text-sm font-bold ${mode.kind === "bond" ? "bg-ink text-white" : "bg-cream"}`}>🔗 Bond</button>
          <button type="button" aria-pressed={mode.kind === "erase"} onClick={() => { setMode({ kind: "erase" }); setSelected(null); }} className={`rounded-xl px-3 py-2 text-sm font-bold ${mode.kind === "erase" ? "bg-ink text-white" : "bg-cream"}`}>🧽 Erase</button>
          <button type="button" onClick={reset} className="rounded-xl bg-cream px-3 py-2 text-sm font-bold">Clear</button>
        </div>
        <p className="text-xs text-ink-soft">
          {mode.kind === "add" ? "Tap empty space to place an atom. " : ""}
          Tap one atom, then another, to share a pair — tap again for double, triple, then none. Drag atoms to tidy up.
        </p>

        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="w-full touch-none rounded-2xl bg-cream" onPointerMove={onMove} onPointerUp={onUp} role="img" aria-label="Molecule canvas">
          <rect x={0} y={0} width={W} height={H} fill="transparent" onPointerDown={onBackground} />
          {bonds.map((b, i) => {
            const A = atoms.find((x) => x.id === b.a);
            const B = atoms.find((x) => x.id === b.b);
            if (!A || !B) return null;
            const len = Math.hypot(B.x - A.x, B.y - A.y) || 1;
            const nx = -(B.y - A.y) / len;
            const ny = (B.x - A.x) / len;
            return (
              <g key={i}>
                {Array.from({ length: b.order }, (_, k) => {
                  const off = (k - (b.order - 1) / 2) * 7;
                  return <line key={k} x1={A.x + nx * off} y1={A.y + ny * off} x2={B.x + nx * off} y2={B.y + ny * off} stroke="#1f1640" strokeWidth={3} strokeLinecap="round" />;
                })}
              </g>
            );
          })}
          {atoms.map((a) => {
            const free = PALETTE[a.el].valence - used(a.id, bonds);
            const lone = (PALETTE[a.el].outer - PALETTE[a.el].valence) / 2;
            const happy = free === 0;
            return (
              <g key={a.id} transform={`translate(${a.x} ${a.y})`} onPointerDown={(e) => onAtomDown(e, a.id)} className="cursor-pointer">
                <circle r={R} fill={ELEMENTS[a.el].color} stroke={selected === a.id ? "#ff4f81" : happy ? "#2fbf71" : free < 0 ? "#dc2626" : "#1f1640"} strokeWidth={selected === a.id || happy ? 4 : 2} />
                <text y={6} textAnchor="middle" fontSize={16} fontWeight={800} fill={["H", "F", "S"].includes(a.el) ? "#1f1640" : "#fff"}>{a.el}</text>
                {Array.from({ length: Math.max(0, free) }, (_, k) => {
                  const ang = (k / Math.max(1, free)) * Math.PI * 2 - Math.PI / 2;
                  return <circle key={`f${k}`} cx={Math.cos(ang) * (R + 7)} cy={Math.sin(ang) * (R + 7)} r={4} fill="#ff8a3d" stroke="#1f1640" strokeWidth={1} />;
                })}
                {happy &&
                  Array.from({ length: lone }, (_, k) => {
                    const ang = Math.PI / 4 + (k * Math.PI * 2) / Math.max(lone, 1);
                    const cx = Math.cos(ang) * (R + 8);
                    const cy = Math.sin(ang) * (R + 8);
                    return (
                      <g key={`l${k}`}>
                        <circle cx={cx - 3} cy={cy} r={2.4} fill="#5b21b6" />
                        <circle cx={cx + 3} cy={cy} r={2.4} fill="#5b21b6" />
                      </g>
                    );
                  })}
              </g>
            );
          })}
        </svg>
        <div className="flex items-center gap-3">
          <button type="button" onClick={check} className="btn btn-sun">🔍 Check molecule</button>
          <span className="text-xs text-ink-soft">🟠 empty hand · 🟢 all hands held · •• lone pair</span>
        </div>
        {feedback && <p className={`animate-pop rounded-2xl p-3 text-sm font-semibold ${feedback.ok ? "bg-leaf/15 text-leaf-ink" : "bg-berry/10 text-berry"}`}>{feedback.text}</p>}
      </div>

      <div className="card space-y-4 p-5">
        <h3 className="font-display text-xl font-semibold">📐 3-D shape</h3>
        {shape && shapeInfo ? (
          <>
            <ShapeView centre={shape.centre} neighbours={shape.neighbours} lone={atoms.length === 2 ? 0 : shape.lone} />
            <p className="font-display text-2xl font-bold">{shapeInfo.name}</p>
            <p className="text-sm">
              Around {ELEMENTS[shape.centre].name}: {shape.neighbours.length} bonded atom{shape.neighbours.length > 1 ? "s" : ""} + {shape.lone} lone pair{shape.lone === 1 ? "" : "s"} → bond angle <strong>{shapeInfo.angle}</strong>
            </p>
            <p className="text-xs text-ink-soft">Electron pairs repel each other and spread out as far as possible (VSEPR). Lone pairs push harder, squeezing the bonds closer.</p>
          </>
        ) : (
          <p className="text-sm text-ink-soft">Build a complete molecule and press <strong>Check</strong> to see its real 3-D shape.</p>
        )}
        <p className="text-xs text-ink-soft">Build 3 molecules to unlock mastery · {built.size}/{TARGETS.length}</p>
      </div>
    </div>
  );
}

function ShapeView({ centre, neighbours, lone }: { centre: Sym; neighbours: Sym[]; lone: number }) {
  const domains = neighbours.length + lone;
  const dirs = DIRS[domains] ?? DIRS[2];
  const items = [
    ...neighbours.map((el, i) => ({ el, d: dirs[i], lone: false })),
    ...Array.from({ length: lone }, (_, i) => ({ el: centre, d: dirs[neighbours.length + i], lone: true })),
  ];
  return (
    <div className="grid h-52 place-items-center perspective-[700px]" aria-hidden>
      <div className="relative size-2 animate-spin-y transform-3d">
        <Ball el={centre} x={0} y={0} z={0} d={40} />
        {items.map((it, i) =>
          it.d ? (
            it.lone ? (
              <span key={i} className="absolute rounded-full bg-grape/30" style={{ width: 22, height: 22, left: -11, top: -11, transform: `translate3d(${it.d[0] * 45}px, ${it.d[1] * 45}px, ${it.d[2] * 45}px)` }} />
            ) : (
              <Ball key={i} el={it.el} x={it.d[0] * 70} y={it.d[1] * 70} z={it.d[2] * 70} d={it.el === "H" ? 24 : 34} />
            )
          ) : null,
        )}
      </div>
    </div>
  );
}

function Ball({ el, x, y, z, d }: { el: Sym; x: number; y: number; z: number; d: number }) {
  return (
    <span
      className="absolute grid place-items-center rounded-full text-[10px] font-black text-ink"
      style={{ width: d, height: d, left: -d / 2, top: -d / 2, background: `radial-gradient(circle at 30% 30%, #fff, ${ELEMENTS[el].color} 60%)`, transform: `translate3d(${x}px, ${y}px, ${z}px)` }}
    >
      {el}
    </span>
  );
}
