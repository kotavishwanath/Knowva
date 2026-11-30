"use client";

import { useEffect, useState } from "react";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";

type Shape = "circle" | "triangle" | "square" | "hexagon";

const ROUNDS: { shape: Shape; options: { id: string; pic: string; label: string; shape: Shape }[]; yes: string }[] = [
  {
    shape: "circle",
    options: [
      { id: "cookie", pic: "🍪", label: "cookie", shape: "circle" },
      { id: "cheese", pic: "🧀", label: "cheese wedge", shape: "triangle" },
      { id: "window", pic: "🪟", label: "window", shape: "square" },
    ],
    yes: "Yes! A cookie is a circle. Round and round, no corners!",
  },
  {
    shape: "triangle",
    options: [
      { id: "donut", pic: "🍩", label: "donut", shape: "circle" },
      { id: "pizza", pic: "🍕", label: "pizza slice", shape: "triangle" },
      { id: "gift", pic: "🎁", label: "present", shape: "square" },
    ],
    yes: "Yes! A pizza slice is a triangle. One, two, three corners!",
  },
  {
    shape: "hexagon",
    options: [
      { id: "ball", pic: "⚽", label: "ball", shape: "circle" },
      { id: "tent", pic: "⛺", label: "tent", shape: "triangle" },
      { id: "honeycomb", pic: "honeycomb", label: "honeycomb", shape: "hexagon" },
    ],
    yes: "Buzz buzz! Bees build hexagons. Six sides that fit together with no gaps!",
  },
  {
    shape: "square",
    options: [
      { id: "window", pic: "🪟", label: "window", shape: "square" },
      { id: "orange", pic: "🍊", label: "orange", shape: "circle" },
      { id: "watermelon", pic: "🍉", label: "watermelon slice", shape: "triangle" },
    ],
    yes: "Yes! The window is a square. Four sides, all the same!",
  },
];

function Outline({ shape, size = 160 }: { shape: Shape; size?: number }) {
  const common = { fill: "#ffc93c55", stroke: "#1f1640", strokeWidth: 6, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      {shape === "circle" && <circle cx={50} cy={50} r={42} {...common} />}
      {shape === "triangle" && <polygon points="50,8 94,90 6,90" {...common} />}
      {shape === "square" && <rect x={10} y={10} width={80} height={80} rx={4} {...common} />}
      {shape === "hexagon" && <polygon points="27,10 73,10 96,50 73,90 27,90 4,50" {...common} />}
    </svg>
  );
}

function Honeycomb() {
  const hex = (cx: number, cy: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i;
      return `${cx + 14 * Math.cos(a)},${cy + 14 * Math.sin(a)}`;
    }).join(" ");
  const cells = [
    [30, 30], [51, 18], [51, 42], [72, 30], [30, 54], [72, 54], [51, 66],
  ];
  return (
    <svg viewBox="0 0 100 90" width={88} height={80} aria-hidden>
      {cells.map(([x, y], i) => (
        <polygon key={i} points={hex(x, y)} fill="#ffc93c" stroke="#b45309" strokeWidth={2.5} />
      ))}
    </svg>
  );
}

/** Sprouts lens: find the shape hiding in everyday things. Voice-first, zero reading. */
export function ShapeHunt() {
  const [round, setRound] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [found, setFound] = useState(0);
  const [locked, setLocked] = useState(false);
  const speak = useSpeak();
  const { celebrate } = useMastery();
  const report = useReportState();
  const r = ROUNDS[round % ROUNDS.length];

  useEffect(() => {
    report(`Shape hunt: looking for a ${r.shape}. Options: ${r.options.map((o) => o.label).join(", ")}. Found so far: ${found}.`);
  }, [r, found, report]);

  function pick(o: (typeof r.options)[number]) {
    if (locked) return;
    if (o.shape === r.shape) {
      setLocked(true);
      buzz([20, 30, 60]);
      void speak(r.yes);
      const n = found + 1;
      setFound(n);
      if (n >= 3) celebrate("shapes-everyday");
      setWrong(null);
      window.setTimeout(() => {
        setRound((x) => x + 1);
        setLocked(false);
      }, 1800);
    } else {
      buzz(80);
      setWrong(o.id);
      void speak(`Hmm, a ${o.label} is a ${o.shape}. Try again!`);
    }
  }

  return (
    <div className="card space-y-6 p-6">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => void speak(`Can you find the ${r.shape}?`)} className="rounded-full bg-cream px-4 py-2 text-3xl" aria-label="Hear the question">
          🔊
        </button>
        <span className="rounded-full bg-paper px-4 py-1 text-3xl shadow" aria-label={`${found} found`}>{"⭐".repeat(Math.min(found, 5)) || "☆"}</span>
      </div>
      <div className="flex justify-center animate-pop" key={round}>
        <Outline shape={r.shape} />
      </div>
      <div className="grid grid-cols-3 gap-4">
        {r.options.map((o) => (
          <button
            key={`${round}-${o.id}`}
            type="button"
            onClick={() => pick(o)}
            aria-label={o.label}
            className={`grid aspect-square place-items-center rounded-3xl bg-cream text-7xl transition hover:scale-105 ${wrong === o.id ? "animate-wiggle bg-berry/20" : ""}`}
          >
            {o.pic === "honeycomb" ? <Honeycomb /> : o.pic}
          </button>
        ))}
      </div>
    </div>
  );
}
