"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { ELEMENT_LIST } from "@/lib/chemistry/elements";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const MAX_P = 20;
/** Most common mass number for elements 1–20. */
const COMMON_MASS = [1, 4, 7, 9, 11, 12, 14, 16, 19, 20, 23, 24, 27, 28, 31, 32, 35, 40, 39, 40];
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (n: number) => String(n).split("").map((d) => SUP[Number(d)]).join("");

interface Challenge {
  text: string;
  check: (p: number, n: number, e: number) => boolean;
  explain: string;
}

const BUILDERS: Challenge[] = [
  { text: "Build a helium atom: 2 protons, 2 neutrons, 2 electrons", check: (p, n, e) => p === 2 && n === 2 && e === 2, explain: "Helium-4: 2 + 2 = mass 4. Its first shell is full, so it's super unreactive." },
  { text: "Build carbon-12 (a neutral atom)", check: (p, n, e) => p === 6 && n === 6 && e === 6, explain: "6 protons makes it carbon; 6 + 6 = 12; 6 electrons cancels the charge." },
  { text: "Build a neutral atom with 3 shells and 1 outer electron", check: (p, _n, e) => p === 11 && e === 11, explain: "2, 8, 1 → sodium! One lonely outer electron is why it's so reactive." },
  { text: "Build a sodium ion, Na⁺", check: (p, n, e) => p === 11 && e === 10 && n >= 11 && n <= 13, explain: "Sodium loses its outer electron: 11 protons, 10 electrons → overall 1+." },
];
const MASTERS: Challenge[] = [
  { text: "Build chlorine-37 (a neutral atom)", check: (p, n, e) => p === 17 && n === 20 && e === 17, explain: "37 − 17 = 20 neutrons. Chlorine is a mix of Cl-35 and Cl-37, giving its average mass of 35.5." },
  { text: "Build an oxide ion, O²⁻", check: (p, n, e) => p === 8 && e === 10 && n >= 8 && n <= 10, explain: "Oxygen gains 2 electrons to fill its outer shell: 8 protons, 10 electrons → 2−." },
  { text: "Build tritium: hydrogen with a mass number of 3", check: (p, n, e) => p === 1 && n === 2 && e === 1, explain: "Same element (1 proton), different neutrons — tritium is a radioactive isotope of hydrogen." },
  { text: "Build the ion with 12 protons and a 2+ charge", check: (p, n, e) => p === 12 && e === 10 && n >= 12 && n <= 14, explain: "Magnesium loses its 2 outer electrons: Mg²⁺ has the same electron arrangement as neon (2, 8)." },
];

const shellsOf = (e: number) => [Math.min(e, 2), Math.min(Math.max(e - 2, 0), 8), Math.min(Math.max(e - 10, 0), 8), Math.max(e - 18, 0)].filter((x) => x > 0);

/** Alternate protons and neutrons so the nucleus looks mixed. `true` = proton. */
function nucleusKinds(p: number, n: number): boolean[] {
  const out: boolean[] = [];
  let a = 0;
  let b = 0;
  for (let i = 0; i < p + n; i++) {
    const proton = (i % 2 === 0 && a < p) || b >= n;
    out.push(proton);
    if (proton) a++;
    else b++;
  }
  return out;
}

function Counter({ label, color, value, set, max }: { label: string; color: string; value: number; set: (v: number) => void; max: number }) {
  return (
    <div className="rounded-2xl bg-cream p-3 text-center">
      <p className="label flex items-center justify-center gap-1"><span className={`inline-block size-3 rounded-full ${color}`} /> {label}</p>
      <div className="mt-1 flex items-center justify-center gap-2">
        <button type="button" onClick={() => set(Math.max(0, value - 1))} className="btn btn-ghost px-3 py-1" aria-label={`Remove one ${label.toLowerCase().slice(0, -1)}`}>−</button>
        <span className="w-8 font-mono text-2xl font-bold">{value}</span>
        <button type="button" onClick={() => set(Math.min(max, value + 1))} className="btn btn-ghost px-3 py-1" aria-label={`Add one ${label.toLowerCase().slice(0, -1)}`}>+</button>
      </div>
    </div>
  );
}

/** Builders & Masters: build atoms, ions and isotopes from protons, neutrons and electrons — with live shells. */
export function AtomBuilder({ lens }: { lens: AgeTier }) {
  const challenges = lens === "masters" ? MASTERS : BUILDERS;
  const [p, setP] = useState(1);
  const [n, setN] = useState(0);
  const [e, setE] = useState(1);
  const [ci, setCi] = useState(0);
  const [doneSet, setDoneSet] = useState<Set<number>>(new Set());
  const [flash, setFlash] = useState<string | null>(null);
  const { celebrate } = useMastery();
  const report = useReportState();

  const el = p >= 1 ? ELEMENT_LIST[p - 1] : null;
  const mass = p + n;
  const charge = p - e;
  const chargeText = charge === 0 ? "neutral" : `${Math.abs(charge) === 1 ? "" : Math.abs(charge)}${charge > 0 ? "+" : "−"}`;
  const ionLabel = el ? `${el.symbol}${charge === 0 ? "" : charge > 0 ? `${Math.abs(charge) === 1 ? "" : sup(Math.abs(charge))}⁺` : `${Math.abs(charge) === 1 ? "" : sup(Math.abs(charge))}⁻`}` : "—";
  const shells = shellsOf(e);
  const common = el ? COMMON_MASS[p - 1] : null;
  const challenge = challenges[ci % challenges.length];

  useEffect(() => {
    report(`Atom builder (${lens}): ${p} protons, ${n} neutrons, ${e} electrons → ${el?.name ?? "nothing"}, mass number ${mass}, charge ${chargeText}. Challenge: ${challenge.text}.`);
  }, [lens, p, n, e, el, mass, chargeText, challenge, report]);

  function update(np: number, nn: number, ne: number) {
    setP(np);
    setN(nn);
    setE(ne);
    setFlash(null);
    if (!doneSet.has(ci % challenges.length) && challenge.check(np, nn, ne)) {
      const next = new Set(doneSet).add(ci % challenges.length);
      setDoneSet(next);
      setFlash(challenge.explain);
      buzz([30, 30, 80]);
      if (next.size >= 3) celebrate("atomic-structure");
    }
  }

  const nucleus = nucleusKinds(p, n).map((proton, i) => {
    const a = i * 2.4;
    const r = 4.2 * Math.sqrt(i);
    return { x: 150 + r * Math.cos(a), y: 150 + r * Math.sin(a), proton };
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div className="card space-y-4 p-5">
        <div className="grid items-center gap-4 sm:grid-cols-[auto_1fr]">
          <svg viewBox="0 0 300 300" className="mx-auto h-auto w-full max-w-[300px]" role="img" aria-label={`Atom with ${p} protons, ${n} neutrons and ${e} electrons`}>
            {[46, 82, 116, 146].map((r, i) => (
              <circle key={r} cx={150} cy={150} r={r} fill="none" stroke={i < shells.length ? "#8b5cf6" : "#1f164015"} strokeWidth={2} strokeDasharray={i < shells.length ? "" : "4 6"} />
            ))}
            {nucleus.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={5} fill={d.proton ? "#ff4f81" : "#9ca3af"} stroke="#1f164033" />
            ))}
            {shells.flatMap((count, si) =>
              Array.from({ length: count }, (_, k) => {
                const r = [46, 82, 116, 146][si];
                const a = (k / count) * Math.PI * 2 - Math.PI / 2;
                return <circle key={`${si}-${k}`} cx={150 + r * Math.cos(a)} cy={150 + r * Math.sin(a)} r={6} fill="#3a8dff" stroke="#fff" strokeWidth={2} />;
              }),
            )}
          </svg>
          <div className="space-y-2 text-center sm:text-left">
            <p className="font-display text-5xl font-bold">{ionLabel}</p>
            <p className="text-lg font-semibold">{el ? `${el.name}${mass ? `-${mass}` : ""}` : "Add a proton to make an element"}</p>
            <p className="font-mono text-sm">Mass number {mass} · Charge {chargeText}</p>
            <p className="font-mono text-sm">Shells: {shells.join(", ") || "—"}</p>
            {el && common !== null && mass !== common && <p className="text-xs text-ink-soft">The most common {el.name.toLowerCase()} has mass {common} — this is a rarer isotope.</p>}
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <Counter label="Protons" color="bg-berry" value={p} max={MAX_P} set={(v) => update(v, n, e)} />
          <Counter label="Neutrons" color="bg-gray-400" value={n} max={24} set={(v) => update(p, v, e)} />
          <Counter label="Electrons" color="bg-sky" value={e} max={MAX_P + 2} set={(v) => update(p, n, v)} />
        </div>
      </div>

      <div className="card space-y-4 p-5">
        <div className="flex items-center justify-between">
          <p className="label">⚛️ Atom challenges</p>
          <span className="chip bg-sun/40">⭐ {doneSet.size}/{challenges.length}</span>
        </div>
        <p className="font-display text-xl font-semibold">{doneSet.has(ci % challenges.length) ? "✅ " : ""}{challenge.text}</p>
        {flash && <p className="animate-pop rounded-2xl bg-leaf/15 p-3 text-sm font-semibold text-leaf-ink">{flash}</p>}
        <div className="flex flex-wrap gap-2">
          {challenges.map((c, i) => (
            <button key={c.text} type="button" onClick={() => { setCi(i); setFlash(null); }} className={`rounded-full px-3 py-1 text-sm font-bold ${i === ci % challenges.length ? "bg-ink text-white" : doneSet.has(i) ? "bg-leaf/20 text-leaf-ink" : "bg-cream"}`}>
              {doneSet.has(i) ? "✓ " : ""}{i + 1}
            </button>
          ))}
        </div>
        <p className="rounded-2xl bg-cream p-3 text-sm">
          🧠 <strong>Trick:</strong> <strong>Protons</strong> decide the element. <strong>Protons + neutrons</strong> = mass number. <strong>Protons − electrons</strong> = charge. Electrons fill shells 2, then 8, then 8.
        </p>
      </div>
    </div>
  );
}
