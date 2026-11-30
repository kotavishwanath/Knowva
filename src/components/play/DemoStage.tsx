"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { fitSize, initialState, keyframesFor, transformOf, type Actor, type Bg, type Demo } from "@/lib/demo-kit";

const BG: Record<Bg, string> = {
  sky: "linear-gradient(#bfe3ff 0%, #eaf6ff 70%, #8fd17f 70%, #6cbf5b 100%)",
  kitchen: "linear-gradient(#fff3dc 0%, #ffe9c2 70%, #d9a86c 70%, #c08a52 100%)",
  lab: "linear-gradient(#efe9ff 0%, #f6f3ff 70%, #b9a7e6 70%, #a08bd8 100%)",
  space:
    "radial-gradient(circle at 12% 20%, #fff 0 1px, transparent 2px), radial-gradient(circle at 72% 12%, #fff 0 1px, transparent 2px), radial-gradient(circle at 40% 80%, #fff 0 1px, transparent 2px), radial-gradient(circle at 88% 64%, #fff 0 1px, transparent 2px), radial-gradient(circle at 25% 55%, #fff 0 1px, transparent 2px), linear-gradient(#0b1028, #1f1640)",
  night: "radial-gradient(circle at 80% 15%, rgb(255 255 255 / 0.25), transparent 30%), linear-gradient(#1f1640, #2e2468)",
  paper: "linear-gradient(rgb(31 22 64 / 0.05) 1px, transparent 1px) 0 0 / 5% 6.667%, linear-gradient(90deg, rgb(31 22 64 / 0.05) 1px, transparent 1px) 0 0 / 5% 6.667%, #fff8ec",
};

const LOOP: Record<NonNullable<Actor["loop"]>, string> = {
  float: "animate-float",
  spin: "kd-spin",
  flicker: "animate-flicker",
  rise: "animate-rise",
  pulse: "kd-pulse",
  jiggle: "kd-jiggle",
  fall: "kd-fall",
};

const colourAnimated = (a: Actor) => (a.k ?? []).some(([, p]) => p.c !== undefined);

function outerStyle(a: Actor): CSSProperties {
  const st = initialState(a);
  const style: CSSProperties = {
    position: "absolute",
    left: `${st.x}%`,
    top: `${st.y}%`,
    opacity: st.o,
    transform: transformOf(st),
    filter: st.f,
    zIndex: a.z,
  };
  const kind = a.kind ?? "emoji";
  if (kind === "box" || kind === "bar") Object.assign(style, { width: `${a.w ?? 20}%`, height: `${a.h ?? 10}%` });
  if (kind === "atom" || kind === "ring" || kind === "orbit") Object.assign(style, { width: `${a.w ?? 8}%`, aspectRatio: "1" });
  if (kind === "atom" && a.h) Object.assign(style, { height: `${a.h}%`, aspectRatio: "auto" });
  if (kind === "path") Object.assign(style, { width: "100%", height: "100%" });
  if ((kind === "box" || kind === "atom") && colourAnimated(a)) Object.assign(style, { background: a.c, borderRadius: a.round ?? (kind === "atom" ? 999 : 0) });
  return style;
}

function ActorBody({ a }: { a: Actor }) {
  const loop = a.loop ? LOOP[a.loop] : "";
  const ls: CSSProperties = {
    ...(a.loopDur ? { animationDuration: `${a.loopDur}s` } : {}),
    ...(a.loopDelay ? { animationDelay: `${a.loopDelay}s` } : {}),
  };
  switch (a.kind ?? "emoji") {
    case "emoji":
      return (
        <span className={`block select-none leading-none ${loop}`} style={{ fontSize: `${a.size ?? 8}cqw`, ...ls }}>
          {a.e}
        </span>
      );
    case "label":
      return (
        <span
          className={`block whitespace-nowrap rounded-full bg-white/95 font-display font-bold text-ink shadow-md ${loop}`}
          style={{ fontSize: `${fitSize(a)}cqw`, padding: "0.7cqw 1.8cqw", ...ls }}
        >
          {a.e}
        </span>
      );
    case "num":
      return (
        <span
          className={`block whitespace-nowrap font-display font-bold leading-none ${loop}`}
          style={{ fontSize: `${fitSize(a)}cqw`, color: a.tc ?? "#1f1640", textShadow: "0 1px 0 rgb(255 255 255 / 0.6)", ...ls }}
        >
          {a.e}
        </span>
      );
    case "box":
      return <div className={`size-full ${loop}`} style={{ background: colourAnimated(a) ? undefined : a.c, borderRadius: a.round ?? 0, ...ls }} />;
    case "atom": {
      const text = a.e ?? "";
      const scale = text.length <= 1 ? 0.5 : text.length <= 2 ? 0.4 : text.length <= 4 ? 0.28 : 0.2;
      return (
        <div
          className={`grid size-full place-items-center font-display font-bold leading-none ${loop}`}
          style={{
            background: colourAnimated(a) ? undefined : a.c,
            borderRadius: a.round ?? 999,
            color: a.tc ?? "#1f1640",
            fontSize: `${(a.w ?? 8) * scale}cqw`,
            boxShadow: "inset 0 -0.6cqw 0 rgb(0 0 0 / 0.12)",
            ...ls,
          }}
        >
          {text}
        </div>
      );
    }
    case "ring":
      return <div className={`size-full rounded-full ${loop}`} style={{ border: `${a.stroke ?? 3}px solid ${a.c ?? "#1f1640"}`, ...ls }} />;
    case "path":
      return (
        <svg viewBox="0 0 100 75" preserveAspectRatio="none" className={`size-full overflow-visible ${loop}`} style={ls} aria-hidden>
          <path d={a.d} fill={a.fill ?? "none"} stroke={a.c ?? "#1f1640"} strokeWidth={a.stroke ?? 1} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "bar": {
      const poles = (a.e ?? "NS").split("");
      return (
        <div className={`flex size-full overflow-hidden rounded-md shadow-md ${loop}`} style={ls}>
          {poles.map((p, i) => (
            <span key={i} className="grid flex-1 place-items-center font-display font-bold text-white" style={{ background: p === "N" ? "#ff4f81" : "#3a8dff", fontSize: "3.4cqw" }}>
              {p}
            </span>
          ))}
        </div>
      );
    }
    case "orbit": {
      const n = Number(a.e ?? 0);
      return (
        <div className="relative size-full rounded-full" style={{ border: `2px dashed ${a.c ?? "#8b5cf6"}` }}>
          <div className="kd-spin absolute inset-0" style={{ animationDuration: `${a.loopDur ?? 6}s` }}>
            {Array.from({ length: n }, (_, i) => {
              const ang = (2 * Math.PI * i) / Math.max(n, 1);
              return (
                <span
                  key={i}
                  className="absolute rounded-full bg-[#3a8dff] shadow"
                  style={{ width: "2.2cqw", height: "2.2cqw", left: `${50 + 50 * Math.sin(ang)}%`, top: `${50 - 50 * Math.cos(ang)}%`, transform: "translate(-50%, -50%)" }}
                />
              );
            })}
          </div>
        </div>
      );
    }
  }
}

/**
 * Plays a real-life “see it for real” demo: actors move along keyframe timelines (Web Animations API)
 * while timed captions explain what is happening.
 */
export function DemoStage({ demo, playing, pace = 1, onCaption }: { demo: Demo; playing: boolean; pace?: number; onCaption?: (text: string) => void }) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const anims = useRef<Animation[]>([]);
  const captionCb = useRef(onCaption);
  const [caption, setCaption] = useState(demo.captions[0]?.[1] ?? "");

  useEffect(() => {
    captionCb.current = onCaption;
  }, [onCaption]);

  useEffect(() => {
    const list: Animation[] = [];
    demo.actors.forEach((a, i) => {
      const el = refs.current[i];
      if (el && typeof el.animate === "function") list.push(el.animate(keyframesFor(a, demo.dur), { duration: demo.dur * pace * 1000, fill: "both" }));
    });
    anims.current = list;
    return () => list.forEach((an) => an.cancel());
  }, [demo, pace]);

  useEffect(() => {
    anims.current.forEach((an) => (playing ? an.play() : an.pause()));
    if (!playing) return;
    const ids = demo.captions.map(([t, text]) =>
      window.setTimeout(() => {
        setCaption(text);
        captionCb.current?.(text);
      }, t * pace * 1000),
    );
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [demo, pace, playing]);

  return (
    <div className="flex h-full flex-col items-center gap-1.5 px-3 pt-3 pb-2">
      <div
        className={`relative aspect-[4/3] w-[78%] shrink-0 overflow-hidden rounded-2xl ring-2 ring-white/20 ${playing ? "" : "[&_*]:[animation-play-state:paused]"}`}
        style={{ background: BG[demo.bg], containerType: "inline-size" }}
        role="img"
        aria-label={demo.captions.map(([, c]) => c).join(" ")}
      >
        {demo.actors.map((a, i) => (
          <div
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            style={outerStyle(a)}
          >
            <ActorBody a={a} />
          </div>
        ))}
      </div>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sun">🎥 See it for real</p>
        <p key={caption} className="kv-up text-sm font-bold leading-snug" aria-live="polite">
          {caption}
        </p>
      </div>
    </div>
  );
}
