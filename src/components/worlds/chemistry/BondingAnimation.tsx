"use client";

import { useEffect, useMemo, useState } from "react";
import { ELEMENTS, type ElementSymbol } from "@/lib/chemistry/elements";
import { expandFormula } from "@/lib/chemistry/atoms";
import type { BondType } from "@/lib/chemistry/recipes";
import { AtomBuddy } from "./AtomBuddy";

const W = 400;
const H = 300;
const CX = W / 2;
const CY = H / 2;
const SIZE = 76;
const MAX_ATOMS = 9;

interface Pt {
  x: number;
  y: number;
}

const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "−": "⁻" };
const sup = (s: string) => s.replace(/./g, (c) => SUP[c] ?? c);

function ring(n: number, r: number, offset = -Math.PI / 2): Pt[] {
  return Array.from({ length: n }, (_, i) => ({ x: CX + r * Math.cos(offset + (2 * Math.PI * i) / n), y: CY + r * Math.sin(offset + (2 * Math.PI * i) / n) }));
}

function grid(n: number, gap: number): Pt[] {
  const cols = n <= 4 ? n : Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  return Array.from({ length: n }, (_, i) => ({
    x: CX + ((i % cols) - (cols - 1) / 2) * gap,
    y: CY + (Math.floor(i / cols) - (rows - 1) / 2) * gap,
  }));
}

interface Plan {
  atoms: ElementSymbol[];
  start: Pt[];
  end: Pt[];
  transfers: { from: number; to: number }[];
  charges: (string | null)[];
  bonds: { a: number; b: number; order: number }[];
  caption: string;
}

function plan(formula: string, fallback: readonly ElementSymbol[], bond: BondType): Plan {
  let atoms = expandFormula(formula, MAX_ATOMS) ?? [...fallback];
  const infos = () => atoms.map((s) => ELEMENTS[s]);

  if (bond === "ionic") {
    // Alternate cations and anions so the lattice looks like a crystal.
    const givers = atoms.filter((s) => ELEMENTS[s].kind === "giver");
    const others = atoms.filter((s) => ELEMENTS[s].kind !== "giver");
    const mixed: ElementSymbol[] = [];
    while (givers.length || others.length) {
      if (givers.length) mixed.push(givers.shift()!);
      if (others.length) mixed.push(others.shift()!);
    }
    atoms = mixed;
    const els = infos();
    const need = els.map((e) => (e.kind === "taker" ? e.hands : 0));
    const transfers: { from: number; to: number }[] = [];
    const given = els.map(() => 0);
    const received = els.map(() => 0);
    els.forEach((g, gi) => {
      if (g.kind !== "giver") return;
      for (let k = 0; k < g.hands; k++) {
        const ti = need.findIndex((n) => n > 0);
        if (ti < 0) break;
        need[ti]--;
        transfers.push({ from: gi, to: ti });
        given[gi]++;
        received[ti]++;
      }
    });
    const charges = els.map((_, i) => (given[i] ? sup(`${given[i] > 1 ? given[i] : ""}+`) : received[i] ? sup(`${received[i] > 1 ? received[i] : ""}−`) : null));
    const giverNames = [...new Set(els.filter((e) => e.kind === "giver").map((e) => e.name))];
    const takerNames = [...new Set(els.filter((e) => e.kind === "taker").map((e) => e.name))];
    return {
      atoms,
      start: ring(atoms.length, 120),
      end: grid(atoms.length, 92),
      transfers,
      charges,
      bonds: [],
      caption: `${giverNames.join(" & ")} hand${giverNames.length === 1 ? "s" : ""} over ${transfers.length} electron${transfers.length === 1 ? "" : "s"} to ${takerNames.join(" & ") || "its partner"}. Now they carry opposite charges — and opposites attract into a crystal!`,
    };
  }

  if (bond === "metallic") {
    return {
      atoms,
      start: ring(atoms.length, 120),
      end: grid(atoms.length, 80),
      transfers: [],
      charges: atoms.map(() => null),
      bonds: [],
      caption: "Metal atoms pool their outer electrons into a shared ‘sea’. That sea is why alloys conduct electricity and can bend without snapping.",
    };
  }

  // Covalent / network / biomolecule: hub-and-spoke around the atom with the most hands.
  const els = infos();
  let hub = 0;
  els.forEach((e, i) => {
    if (e.hands > els[hub].hands) hub = i;
  });
  const others = atoms.map((_, i) => i).filter((i) => i !== hub);
  const end: Pt[] = atoms.map(() => ({ x: CX, y: CY }));
  const spokes = ring(Math.max(others.length, 1), 110, others.length === 2 ? Math.PI : -Math.PI / 2);
  others.forEach((idx, k) => (end[idx] = spokes[k]));
  let capacity = els[hub].hands;
  const bonds = others.map((idx) => {
    const order = Math.max(1, Math.min(3, els[idx].hands, capacity > 0 ? capacity : 1));
    capacity -= order;
    return { a: hub, b: idx, order };
  });
  const caption =
    bond === "network"
      ? "Every atom shares pairs with its neighbours in a giant 3-D network — that's what makes it so hard."
      : bond === "biomolecule"
        ? "Living things build this big molecule with enzymes, sharing electron pairs one bond at a time."
        : `Nobody gives anything away — they SHARE. Each glowing pair of electrons between two atoms is one bond${bonds.some((b) => b.order > 1) ? "; double lines mean two shared pairs" : ""}.`;
  return { atoms, start: ring(atoms.length, 120), end, transfers: [], charges: atoms.map(() => null), bonds, caption };
}

/** The “magnetic LEGO hands” moment: atoms glide together and visibly give or share electrons. */
export function BondingAnimation({ formula, elements, bond }: { formula: string; elements: readonly ElementSymbol[]; bond: BondType }) {
  const p = useMemo(() => plan(formula, elements, bond), [formula, elements, bond]);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [50, 950, 2000].map((ms, i) => window.setTimeout(() => setPhase(i + 1), ms));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  const pos = (i: number) => (phase >= 1 ? p.end[i] : p.start[i]);

  return (
    <div className="absolute inset-0 flex flex-col">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1" role="img" aria-label="Atoms bonding">
        {/* Covalent bonds with shared pairs */}
        {p.bonds.map((b, i) => {
          const A = p.end[b.a];
          const B = p.end[b.b];
          const dx = B.x - A.x;
          const dy = B.y - A.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          return (
            <g key={i} style={{ opacity: phase >= 2 ? 1 : 0, transition: "opacity 0.6s" }}>
              {Array.from({ length: b.order }, (_, k) => {
                const off = (k - (b.order - 1) / 2) * 7;
                return <line key={k} x1={A.x + nx * off} y1={A.y + ny * off} x2={B.x + nx * off} y2={B.y + ny * off} stroke="#ffc93c" strokeWidth={4} strokeLinecap="round" opacity={0.85} />;
              })}
              {Array.from({ length: b.order }, (_, k) => {
                const mx = (A.x + B.x) / 2 + nx * (k - (b.order - 1) / 2) * 14;
                const my = (A.y + B.y) / 2 + ny * (k - (b.order - 1) / 2) * 14;
                return (
                  <g key={`pair-${k}`}>
                    <circle cx={mx - dx / len * 5} cy={my - dy / len * 5} r={4.5} fill="#fff" stroke="#1f1640" strokeWidth={1.5} />
                    <circle cx={mx + dx / len * 5} cy={my + dy / len * 5} r={4.5} fill="#ffc93c" stroke="#1f1640" strokeWidth={1.5} />
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* Atoms */}
        {p.atoms.map((s, i) => {
          const at = pos(i);
          return (
            <g key={i} style={{ transform: `translate(${at.x - SIZE / 2}px, ${at.y - SIZE / 2}px)`, transition: "transform 0.85s cubic-bezier(.34,1.56,.64,1)" }}>
              <AtomBuddy el={ELEMENTS[s]} size={SIZE} ion={phase >= 3 && p.charges[i] !== null} hideHands={phase >= 2 && p.bonds.length > 0} />
              {p.charges[i] && (
                <text x={SIZE - 4} y={12} fontSize={18} fontWeight={900} fill={p.charges[i]!.includes("⁺") ? "#ff4f81" : "#3a8dff"} style={{ opacity: phase >= 3 ? 1 : 0, transition: "opacity 0.4s" }}>
                  {p.charges[i]}
                </text>
              )}
            </g>
          );
        })}

        {/* Electron transfers (ionic) */}
        {p.transfers.map((t, i) => {
          const from = p.end[t.from];
          const to = p.end[t.to];
          const at = phase >= 2 ? to : from;
          return (
            <circle
              key={`e-${i}`}
              r={6}
              fill="#ffc93c"
              stroke="#1f1640"
              strokeWidth={2}
              style={{
                transform: `translate(${at.x + 14}px, ${at.y - 18}px)`,
                transition: `transform 0.7s ease-in-out ${i * 0.15}s, opacity 0.4s`,
                opacity: phase >= 1 && phase < 3 ? 1 : 0,
              }}
            />
          );
        })}

        {/* Electron sea (metallic) */}
        {bond === "metallic" &&
          phase >= 2 &&
          Array.from({ length: 16 }, (_, i) => (
            <circle key={`sea-${i}`} cx={CX - 110 + (i % 8) * 31} cy={CY - 40 + Math.floor(i / 8) * 80} r={4} fill="#ffc93c" stroke="#1f1640" strokeWidth={1} className="animate-float" style={{ animationDelay: `${(i % 5) * 0.3}s`, animationDuration: `${2 + (i % 3)}s` }} />
          ))}
      </svg>
      <p className="mx-3 mb-3 rounded-2xl bg-white/80 px-3 py-2 text-center text-xs font-semibold transition-opacity duration-500" style={{ opacity: phase >= 2 ? 1 : 0 }}>
        {p.caption}
      </p>
    </div>
  );
}
