"use client";

import { useEffect, useRef, useState } from "react";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";
import { useAnimationFrame } from "@/components/play/useAnimationFrame";

type OrientationCtor = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<"granted" | "denied"> };

/** Sprouts lens: tilt the plank (or the phone!) to roll a ball into the basket. */
export function TiltRoll() {
  const [angle, setAngle] = useState(0);
  const angleRef = useRef(0);
  const sim = useRef({ x: -0.8, v: 0, scored: false });
  const goalCount = useRef(0);
  const [x, setX] = useState(-0.8);
  const [goals, setGoals] = useState(0);
  const [usingPhone, setUsingPhone] = useState(false);
  const speak = useSpeak();
  const { celebrate } = useMastery();
  const report = useReportState();

  useEffect(() => {
    angleRef.current = angle;
  }, [angle]);

  useEffect(() => {
    report(`Tilt game. Plank angle ${angle.toFixed(0)}°. Goals: ${goals}.`);
  }, [angle, goals, report]);

  useEffect(() => {
    if (!usingPhone) return;
    const onTilt = (e: DeviceOrientationEvent) => setAngle(Math.max(-30, Math.min(30, e.gamma ?? 0)));
    window.addEventListener("deviceorientation", onTilt);
    return () => window.removeEventListener("deviceorientation", onTilt);
  }, [usingPhone]);

  useAnimationFrame((dt) => {
    const s = sim.current;
    const a = 9.8 * Math.sin((angleRef.current * Math.PI) / 180) * 0.35;
    s.v = (s.v + a * dt) * 0.995;
    s.x += s.v * dt;
    if (s.x < -1) {
      s.x = -1;
      if (Math.abs(s.v) > 0.3) buzz(25);
      s.v = -s.v * 0.45;
    }
    if (s.x > 0.92 && !s.scored) {
      s.scored = true;
      buzz([30, 30, 80]);
      void speak("Yay! Gravity pulled the ball down the slope into the basket!");
      setGoals((g) => g + 1);
      if (++goalCount.current >= 2) celebrate("gravity-falling");
      window.setTimeout(() => {
        sim.current = { x: -0.8, v: 0, scored: false };
      }, 1200);
    }
    setX(Math.min(s.x, 0.95));
  }, true);

  async function enablePhone() {
    const ctor = (typeof DeviceOrientationEvent !== "undefined" ? DeviceOrientationEvent : undefined) as OrientationCtor | undefined;
    if (ctor?.requestPermission) {
      const res = await ctor.requestPermission().catch(() => "denied" as const);
      if (res !== "granted") return;
    }
    setUsingPhone(true);
  }

  return (
    <div className="card overflow-hidden p-0">
      <div className="relative h-[320px] bg-linear-to-b from-sun/20 to-cream">
        <div className="absolute left-1/2 top-1/2 h-4 w-[80%] -translate-x-1/2 rounded-full bg-tangerine shadow transition-transform" style={{ transform: `translate(-50%, -50%) rotate(${angle}deg)` }}>
          <span className="absolute -top-14 text-5xl transition-none" style={{ left: `calc(${((x + 1) / 2) * 100}% - 24px)` }} aria-label="ball">⚽</span>
          <span className="absolute -right-6 -top-12 text-5xl" aria-label="basket">🧺</span>
        </div>
        <div className="absolute bottom-12 left-1/2 size-0 -translate-x-1/2 border-x-[22px] border-b-[40px] border-x-transparent border-b-ink/60" />
        <div className="absolute right-4 top-4 rounded-full bg-paper px-4 py-1 text-3xl shadow">{"⭐".repeat(Math.min(goals, 5)) || "☆"}</div>
      </div>
      <div className="grid grid-cols-3 gap-3 p-5">
        <button type="button" aria-label="Tilt left" onClick={() => setAngle((a) => Math.max(-30, a - 6))} className="rounded-3xl bg-cream py-5 text-5xl">↙️</button>
        <button type="button" aria-label="Use phone tilt" onClick={enablePhone} className={`rounded-3xl py-5 text-5xl ${usingPhone ? "bg-leaf/30" : "bg-sun"}`}>📱</button>
        <button type="button" aria-label="Tilt right" onClick={() => setAngle((a) => Math.min(30, a + 6))} className="rounded-3xl bg-cream py-5 text-5xl">↘️</button>
      </div>
    </div>
  );
}
