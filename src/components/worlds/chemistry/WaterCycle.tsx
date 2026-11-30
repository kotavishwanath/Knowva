"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { shuffle } from "@/lib/tricks";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";

const STAGES = [
  { id: "evaporation", button: "☀️ Warm the sea", name: "Evaporation", say: "The sun warms the sea. Some water floats up as invisible vapour!", wrong: "First the water needs to get into the sky — warm the sea!" },
  { id: "condensation", button: "❄️ Cool it high up", name: "Condensation", say: "High up it's cold, so the vapour turns into tiny drops. That makes a cloud!", wrong: "The vapour is in the sky — now it needs to cool down and make a cloud." },
  { id: "precipitation", button: "🌧️ Let it rain", name: "Precipitation", say: "The cloud gets heavy and it rains on the mountain!", wrong: "The cloud is full of drops — let it rain!" },
  { id: "collection", button: "🏞️ Flow to the sea", name: "Collection", say: "The rain runs down the river and back into the sea. Round and round it goes!", wrong: "The rain is on the mountain — let it flow back to the sea." },
] as const;

/** Sprouts & Explorers: run the water cycle machine in order; Explorers then put the stage names in order. */
export function WaterCycle({ lens }: { lens: AgeTier }) {
  const explorers = lens === "explorers";
  const [stage, setStage] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [hint, setHint] = useState<string | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [pool, setPool] = useState<string[]>(() => shuffle(STAGES.map((s) => s.name)));
  const [quizDone, setQuizDone] = useState(false);
  const { celebrate } = useMastery();
  const report = useReportState();
  const speak = useSpeak();

  useEffect(() => {
    report(`Water cycle (${lens}): ${stage} of 4 stages done in this lap, ${cycles} full cycles. Next expected: ${STAGES[stage % 4].name}.`);
  }, [lens, stage, cycles, report]);

  function press(i: number) {
    if (i !== stage % 4) {
      buzz(80);
      setHint(STAGES[stage % 4].wrong);
      if (!explorers) void speak(STAGES[stage % 4].wrong);
      return;
    }
    buzz(20);
    setHint(null);
    const s = STAGES[i];
    if (!explorers) void speak(s.say);
    if (i === 3) {
      const c = cycles + 1;
      setCycles(c);
      setStage(0);
      if (!explorers) celebrate("water-cycle");
    } else setStage(i + 1);
  }

  function tapName(n: string) {
    const expected = STAGES[order.length].name;
    if (n !== expected) {
      buzz(80);
      setHint(`Not yet — what happens ${order.length === 0 ? "first, when the Sun warms the sea" : `after ${order[order.length - 1].toLowerCase()}`}?`);
      return;
    }
    const next = [...order, n];
    setOrder(next);
    setPool((p) => p.filter((x) => x !== n));
    setHint(null);
    buzz(20);
    if (next.length === 4) {
      setQuizDone(true);
      buzz([30, 30, 80]);
      celebrate("water-cycle");
    }
  }

  const done = (i: number) => (cycles > 0 && stage === 0 ? true : i < stage);
  const vapour = done(0);
  const cloud = done(1);
  const rain = done(2) && !(cycles > 0 && stage === 0);
  const river = done(3) || (cycles > 0 && stage === 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div className="card space-y-4 p-4">
        <svg viewBox="0 0 600 300" className="h-auto w-full rounded-3xl" role="img" aria-label="Water cycle scene">
          <rect width={600} height={300} fill="#dbeafe" />
          <circle cx={70} cy={60} r={34} fill="#ffc93c" />
          <polygon points="360,240 470,90 590,240" fill="#7c8a6a" />
          <polygon points="440,130 470,90 500,130 480,124 470,135 458,124" fill="#fff" />
          <rect y={220} width={330} height={80} fill="#3a8dff" />
          <rect x={330} y={240} width={270} height={60} fill="#7fb069" />
          <path d="M470 150 C 450 200, 400 230, 330 250" stroke="#3a8dff" strokeWidth={river ? 12 : 3} fill="none" opacity={river ? 1 : 0.4} className="transition-all duration-1000" />
          {vapour && !cloud && [120, 180, 240].map((x, i) => (
            <text key={x} x={x} y={200} fontSize={22} className="animate-rise" style={{ animationDelay: `${i * 0.4}s` }}>〰️</text>
          ))}
          <g style={{ opacity: vapour ? 1 : 0, transform: cloud ? "scale(1)" : "scale(0.6)", transformOrigin: "330px 70px", transition: "all 1s ease" }}>
            <ellipse cx={330} cy={70} rx={70} ry={34} fill={cloud ? "#94a3b8" : "#f8fafc"} />
            <ellipse cx={380} cy={60} rx={50} ry={30} fill={cloud ? "#94a3b8" : "#f8fafc"} />
            <ellipse cx={290} cy={80} rx={46} ry={26} fill={cloud ? "#94a3b8" : "#f8fafc"} />
          </g>
          {rain && [360, 390, 420, 450, 480].map((x, i) => (
            <text key={x} x={x} y={130} fontSize={20} className="animate-rise" style={{ animationDirection: "reverse", animationDelay: `${i * 0.25}s` }}>💧</text>
          ))}
          {explorers &&
            STAGES.map((s, i) =>
              done(i) ? (
                <text key={s.id} x={[150, 300, 430, 380][i]} y={[180, 30, 150, 225][i]} fontSize={15} fontWeight={800} fill="#1f1640">{s.name}</text>
              ) : null,
            )}
        </svg>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STAGES.map((s, i) => (
            <button key={s.id} type="button" onClick={() => press(i)} className={`btn py-3 text-base ${done(i) && !(cycles > 0 && stage === 0) ? "bg-leaf/20" : "btn-ghost"}`}>
              {s.button}
            </button>
          ))}
        </div>
        {hint && <p className="animate-pop rounded-2xl bg-berry/10 p-3 text-sm font-semibold text-berry">{hint}</p>}
      </div>

      <div className="card space-y-4 p-5">
        <div className="flex items-center justify-between">
          <p className="label">💧 The water cycle</p>
          <span className="chip bg-sun/40">🔁 Cycles: {cycles}</span>
        </div>
        <p className={`font-display font-semibold ${explorers ? "text-xl" : "text-2xl"}`}>
          {stage === 0 && cycles === 0 ? "Press the buttons in the right order to move the water around!" : cycles > 0 && stage === 0 ? "🎉 The water is back in the sea. Go round again!" : STAGES[stage - 1].say}
        </p>
        {explorers && cycles > 0 && (
          <div className="space-y-2 rounded-2xl bg-grape/10 p-3">
            <p className="font-semibold">🧩 Put the stages in order:</p>
            <div className="flex min-h-10 flex-wrap gap-2">
              {order.map((n, i) => (
                <span key={n} className="chip bg-leaf text-white">{i + 1}. {n}</span>
              ))}
            </div>
            {!quizDone ? (
              <div className="flex flex-wrap gap-2">
                {pool.map((n) => (
                  <button key={n} type="button" onClick={() => tapName(n)} className="btn btn-ghost py-1 text-sm">{n}</button>
                ))}
              </div>
            ) : (
              <p className="animate-pop text-sm font-semibold text-leaf-ink">✅ Evaporation → Condensation → Precipitation → Collection!</p>
            )}
          </div>
        )}
        <p className="rounded-2xl bg-cream p-3 text-sm">
          🧠 <strong>Trick:</strong> {explorers ? "Every Cloud Pours Constantly → Evaporation, Condensation, Precipitation, Collection." : "Up as vapour, cool into a cloud, down as rain, back to the sea!"}
        </p>
      </div>
    </div>
  );
}
