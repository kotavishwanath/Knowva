/**
 * A tiny declarative animation kit for “see it for real” trick demos.
 * Each demo is a stage (4:3) with actors — emoji, labels, shapes — that move along keyframe timelines.
 * Coordinates are percentages of the stage: x 0→100 left→right, y 0→100 top→bottom.
 */

export type Bg = "sky" | "kitchen" | "lab" | "space" | "night" | "paper";

export interface Props {
  x?: number;
  y?: number;
  /** uniform scale */
  s?: number;
  sx?: number;
  sy?: number;
  /** opacity */
  o?: number;
  /** rotation in degrees */
  r?: number;
  /** CSS filter, e.g. "sepia(1)" */
  f?: string;
  /** background colour (box / atom / tile actors) */
  c?: string;
}

export type Kf = readonly [number, Props];

export interface Actor extends Props {
  kind?: "emoji" | "label" | "num" | "box" | "ring" | "path" | "bar" | "atom" | "orbit";
  /** emoji / text / atom symbol / bar poles ("NS") / orbit electron count */
  e?: string;
  /** font size as % of stage width */
  size?: number;
  /** width / height as % of the stage */
  w?: number;
  h?: number;
  /** corner radius in px (999 = pill/circle) */
  round?: number;
  /** SVG path in a 100 × 75 viewBox */
  d?: string;
  fill?: string;
  stroke?: number;
  /** text colour for num/label/atom */
  tc?: string;
  k?: Kf[];
  loop?: "float" | "spin" | "flicker" | "rise" | "pulse" | "jiggle" | "fall";
  loopDur?: number;
  loopDelay?: number;
  ease?: string;
  z?: number;
}

export interface Demo {
  bg: Bg;
  /** seconds */
  dur: number;
  actors: Actor[];
  captions: (readonly [number, string])[];
}

/* ───────── keyframe helpers ───────── */
export const fadeIn = (t: number, d = 0.35): Kf[] => [
  [t, { o: 0 }],
  [t + d, { o: 1 }],
];
export const fadeOut = (t: number, d = 0.35): Kf[] => [
  [t, { o: 1 }],
  [t + d, { o: 0 }],
];
export const during = (t1: number, t2: number): Kf[] => [...fadeIn(t1), ...fadeOut(t2)];
export const popIn = (t: number): Kf[] => [
  [t, { s: 0, o: 0 }],
  [t + 0.3, { s: 1.15, o: 1 }],
  [t + 0.45, { s: 1 }],
];
/** Hold still until `t`, then move to `to` by `t2`. */
export const moveTo = (t: number, t2: number, to: Props): Kf[] => [
  [t, {}],
  [t2, to],
];

/* ───────── actor helpers ───────── */
type Rest = Partial<Actor>;
export const em = (e: string, x: number, y: number, size: number, rest: Rest = {}): Actor => ({ e, x, y, size, ...rest });
export const label = (e: string, x: number, y: number, t: number, until?: number, rest: Rest = {}): Actor => ({
  kind: "label",
  e,
  x,
  y,
  o: 0,
  k: until ? during(t, until) : fadeIn(t),
  ...rest,
});
export const big = (e: string, x: number, y: number, t: number, rest: Rest = {}): Actor => ({ kind: "num", e, x, y, size: 9, o: 0, s: 0, k: popIn(t), ...rest });
export const box = (x: number, y: number, w: number, h: number, c: string, rest: Rest = {}): Actor => ({ kind: "box", x, y, w, h, c, ...rest });
export const atom = (e: string, x: number, y: number, w: number, c: string, rest: Rest = {}): Actor => ({ kind: "atom", e, x, y, w, c, ...rest });
export const tile = (e: string, x: number, y: number, c: string, rest: Rest = {}): Actor => ({ kind: "atom", e, x, y, w: 13, c, round: 14, ...rest });
export const path = (d: string, color: string, rest: Rest = {}): Actor => ({ kind: "path", d, c: color, x: 50, y: 50, ...rest });
export const ring = (x: number, y: number, w: number, color: string, rest: Rest = {}): Actor => ({ kind: "ring", x, y, w, c: color, ...rest });

/** Circle-sector path for pies (viewBox 100 × 75). */
export function sector(cx: number, cy: number, r: number, from: number, to: number): string {
  const p = (a: number) => `${(cx + r * Math.sin((a * Math.PI) / 180)).toFixed(2)} ${(cy - r * Math.cos((a * Math.PI) / 180)).toFixed(2)}`;
  return `M${cx} ${cy} L${p(from)} A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${p(to)} Z`;
}

/* ───────── runtime: turn an actor into Web Animations keyframes ───────── */

/** Approximate width of a character in the display font, in em. */
export const CHAR_EM = 0.55;
export const LABEL_PAD = 3.6;

/** Font size (cqw) for text actors, shrunk if needed so the text never runs off the stage at any point on its path. */
export function fitSize(a: Actor): number {
  const size = a.size ?? (a.kind === "label" ? 3.4 : 9);
  if (a.kind !== "label" && a.kind !== "num") return size;
  const xs = [a.x ?? 50, ...(a.k ?? []).flatMap(([, p]) => (p.x === undefined ? [] : [p.x]))];
  const room = Math.min(...xs.map((x) => 2 * Math.min(x, 100 - x))) - 2 - (a.kind === "label" ? LABEL_PAD : 0);
  const len = Math.max([...(a.e ?? "")].length, 1);
  return Math.max(1.8, Math.min(size, room / (len * CHAR_EM)));
}

interface State {
  x: number;
  y: number;
  s: number;
  sx: number;
  sy: number;
  o: number;
  r: number;
  f: string;
  c?: string;
}

export const transformOf = (st: { s: number; sx: number; sy: number; r: number }) => `translate(-50%, -50%) rotate(${st.r}deg) scale(${st.s * st.sx}, ${st.s * st.sy})`;

export function initialState(a: Actor): State {
  return { x: a.x ?? 50, y: a.y ?? 50, s: a.s ?? 1, sx: a.sx ?? 1, sy: a.sy ?? 1, o: a.o ?? 1, r: a.r ?? 0, f: a.f ?? "none", c: a.c };
}

export function keyframesFor(a: Actor, dur: number): Keyframe[] {
  const ease = a.ease ?? "ease-in-out";
  const colour = (a.k ?? []).some(([, p]) => p.c !== undefined) && (a.kind === "box" || a.kind === "atom");
  const frame = (st: State, offset: number): Keyframe => ({
    offset,
    left: `${st.x}%`,
    top: `${st.y}%`,
    opacity: st.o,
    transform: transformOf(st),
    filter: st.f,
    ...(colour && st.c ? { background: st.c } : {}),
    easing: ease,
  });
  let cur = initialState(a);
  const out: Keyframe[] = [frame(cur, 0)];
  const steps = [...(a.k ?? [])].sort((p, q) => p[0] - q[0]);
  for (const [t, p] of steps) {
    cur = { ...cur, ...p };
    out.push(frame(cur, Math.max(0, Math.min(1, t / dur))));
  }
  out.push(frame(cur, 1));
  return out;
}
