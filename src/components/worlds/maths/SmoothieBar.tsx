"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { Feedback, GoalChip, LabGrid, Panel, Stepper, rng, useGoal } from "@/components/play/kit";

const FRUIT = [
  { e: "🍌", name: "banana", c: "#ffd54a" },
  { e: "🍓", name: "strawberry", c: "#ff4f81" },
  { e: "🫐", name: "blueberry", c: "#5b6cff" },
  { e: "🥭", name: "mango", c: "#ffa63d" },
] as const;

function recipe(round: number) {
  const r = rng(round + 21);
  const a = r(1, 4);
  let b = r(1, 5);
  if (b === a) b += 1;
  const scale = r(2, 4);
  const pair = [FRUIT[round % 4], FRUIT[(round + 1) % 4]] as const;
  return { a, b, scale, pair };
}

function share(round: number) {
  const r = rng(round + 77);
  const parts = [r(1, 4), r(1, 4), r(1, 3)];
  const unit = r(2, 9) * 5;
  return { parts, total: parts.reduce((x, y) => x + y, 0) * unit, unit };
}

/** Builders: scale a smoothie recipe in proportion. Masters: share money in a three-part ratio. */
export function SmoothieBar({ lens }: { lens: AgeTier }) {
  const masters = lens === "masters";
  const [round, setRound] = useState(0);
  const [x, setX] = useState(masters ? 0 : 1);
  const [y, setY] = useState(masters ? 0 : 1);
  const [z, setZ] = useState(0);
  const [result, setResult] = useState<null | boolean>(null);
  const goal = useGoal("ratio-proportion", 3);
  const report = useReportState();
  const rec = recipe(round);
  const sh = share(round);

  useEffect(() => {
    report(
      masters
        ? `Ratio sharing: £${sh.total} in ratio ${sh.parts.join(":")}. Child's shares £${x}, £${y}, £${z}.`
        : `Smoothie bar: recipe ${rec.a} ${rec.pair[0].name} : ${rec.b} ${rec.pair[1].name}, making ${rec.scale}× as much. Child chose ${x} and ${y}.`,
    );
  }, [masters, sh, rec, x, y, z, report]);

  function check() {
    const ok = masters
      ? x === sh.parts[0] * sh.unit && y === sh.parts[1] * sh.unit && z === sh.parts[2] * sh.unit
      : x === rec.a * rec.scale && y === rec.b * rec.scale;
    setResult(ok);
    goal.hit(ok);
  }

  function next() {
    setRound((n) => n + 1);
    setX(masters ? 0 : 1);
    setY(masters ? 0 : 1);
    setZ(0);
    setResult(null);
  }

  const reset = (set: (v: number) => void) => (v: number) => {
    set(v);
    setResult(null);
  };

  if (masters) {
    const names = ["🧒 Ava", "👦 Ben", "👧 Cal"];
    return (
      <LabGrid>
        <Panel title="💷 Share the prize money" right={<GoalChip score={goal.score} goal={goal.goal} />}>
          <p className="font-display text-xl font-semibold">
            Share <span className="text-grape-ink">£{sh.total}</span> in the ratio <span className="font-mono">{sh.parts.join(" : ")}</span>
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stepper label={names[0]} value={x} min={0} max={sh.total} step={5} onChange={reset(setX)} format={(v) => `£${v}`} />
            <Stepper label={names[1]} value={y} min={0} max={sh.total} step={5} onChange={reset(setY)} format={(v) => `£${v}`} />
            <Stepper label={names[2]} value={z} min={0} max={sh.total} step={5} onChange={reset(setZ)} format={(v) => `£${v}`} />
          </div>
          <p className="text-center font-mono text-sm">Shared so far: £{x + y + z} of £{sh.total}</p>
          {result === null ? (
            <button type="button" onClick={check} className="btn btn-primary w-full">Check the shares</button>
          ) : (
            <Feedback ok={result}>
              {result ? "✅ Perfect sharing! " : "💡 "}
              {sh.parts.join(" + ")} = {sh.parts.reduce((a, b) => a + b, 0)} parts · £{sh.total} ÷ {sh.parts.reduce((a, b) => a + b, 0)} = £{sh.unit} per part → £{sh.parts.map((p) => p * sh.unit).join(", £")}
              {result && <button type="button" onClick={next} className="btn btn-sun mt-3 w-full">Next prize →</button>}
            </Feedback>
          )}
        </Panel>
        <Panel title="🧠 Method">
          <ol className="list-inside list-decimal space-y-1 text-sm">
            <li>Add the ratio numbers to find the total number of parts.</li>
            <li>Divide the money by the number of parts → one part.</li>
            <li>Multiply one part by each person&apos;s number.</li>
            <li>Check: the shares must add back up to the total.</li>
          </ol>
        </Panel>
      </LabGrid>
    );
  }

  const [f1, f2] = rec.pair;
  const totalParts = x + y;
  return (
    <LabGrid>
      <Panel title="🥤 Smoothie bar" right={<GoalChip score={goal.score} goal={goal.goal} />}>
        <p className="font-display text-lg font-semibold">
          Recipe for 1 smoothie: <span className="whitespace-nowrap">{rec.a} {f1.e}</span> : <span className="whitespace-nowrap">{rec.b} {f2.e}</span>
        </p>
        <p className="rounded-2xl bg-sun/25 p-3 font-semibold">🎉 A party! Make {rec.scale} smoothies&apos; worth — it must taste exactly the same.</p>
        <div className="mx-auto flex h-56 w-32 flex-col-reverse overflow-hidden rounded-b-[2rem] rounded-t-lg border-4 border-ink/25 bg-white/60">
          <div className="transition-all duration-500" style={{ height: `${(x / Math.max(totalParts, 1)) * 100}%`, background: f1.c }} />
          <div className="transition-all duration-500" style={{ height: `${(y / Math.max(totalParts, 1)) * 100}%`, background: f2.c }} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Stepper label={`${f1.e} ${f1.name}s`} value={x} min={0} max={24} onChange={reset(setX)} />
          <Stepper label={`${f2.e} ${f2.name}s`} value={y} min={0} max={24} onChange={reset(setY)} />
        </div>
      </Panel>
      <Panel title="🎯 Same taste?">
        {result === null ? (
          <button type="button" onClick={check} className="btn btn-primary w-full">Taste test!</button>
        ) : (
          <Feedback ok={result}>
            {result
              ? `😋 Delicious — ${x} : ${y} is the same as ${rec.a} : ${rec.b}, just × ${rec.scale}.`
              : `🤢 Tastes different! Multiply BOTH parts by ${rec.scale}: ${rec.a} × ${rec.scale} and ${rec.b} × ${rec.scale}.`}
            {result && <button type="button" onClick={next} className="btn btn-sun mt-3 w-full">Next recipe →</button>}
          </Feedback>
        )}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">🧠 A ratio is a recipe. Double one part and you must double the other — adding the same number to both changes the taste!</p>
      </Panel>
    </LabGrid>
  );
}
