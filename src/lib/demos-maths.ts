import { atom, big, box, during, em, fadeIn, label, path, popIn, ring, sector, tile, type Actor, type Demo, type Kf } from "./demo-kit";

type Caps = Demo["captions"];
const PURPLE = "#5b21b6";
const ORANGE = "#b24a07";

/* ───────── generators ───────── */

/** Two groups of objects join; the second group is counted on one by one. */
function combine(a: number, b: number, e: string, captions: Caps, eq?: string): Demo {
  const pos = (j: number) => ({ x: 14 + (j % 10) * 8, y: 46 + Math.floor(j / 10) * 14 });
  const actors: Actor[] = [];
  for (let i = 0; i < a; i++) actors.push(em(e, pos(i).x, pos(i).y, 6.5, { o: 0, s: 0, k: popIn(0.2 + i * 0.08) }));
  if (a > 0) actors.push(big(String(a), pos(a - 1).x, pos(a - 1).y - 11, 0.5 + a * 0.08, { size: 4.6, tc: PURPLE }));
  for (let i = 0; i < b; i++) {
    const p = pos(a + i);
    const t = 1.8 + i * 0.5;
    actors.push(em(e, 62 + (i % 5) * 7, 16 + Math.floor(i / 5) * 10, 6.5, { o: 0, s: 0, k: [...popIn(0.8 + i * 0.08), [t, {}], [t + 0.4, { x: p.x, y: p.y }]] }));
    actors.push(big(String(a + i + 1), p.x, p.y - 11, t + 0.4, { size: 4.6, tc: ORANGE }));
  }
  if (b === 0) actors.push(label("+ 0 → nothing joins!", 70, 18, 1));
  const end = 1.8 + b * 0.5 + 0.6;
  actors.push(big(eq ?? `${a} + ${b} = ${a + b}`, 50, 80, end, { size: 9 }));
  return { bg: "paper", dur: end + 2.2, actors, captions };
}

/** Fill a ten frame first, then spill into the next one. */
function tenFrame(a: number, b: number): Demo {
  const fill = 10 - a;
  const cell = (f: number, j: number) => ({ x: (f === 0 ? 16 : 58) + (j % 5) * 7, y: 36 + Math.floor(j / 5) * 10 });
  const actors: Actor[] = [box(30, 41, 38, 22, "#ffffff", { round: 10 }), box(72, 41, 38, 22, "#ffffff", { round: 10 })];
  for (let f = 0; f < 2; f++) for (let j = 0; j < 10; j++) actors.push(box(cell(f, j).x, cell(f, j).y, 6, 8, "#1f164012", { round: 4 }));
  for (let i = 0; i < a; i++) actors.push(atom("", cell(0, i).x, cell(0, i).y, 4.6, "#3a8dff", { o: 0, s: 0, k: popIn(0.2 + i * 0.08) }));
  for (let i = 0; i < b; i++) {
    const target = i < fill ? cell(0, a + i) : cell(1, i - fill);
    const t = 1.6 + i * 0.35 + (i >= fill ? 0.6 : 0);
    actors.push(atom("", 30 + i * 6, 76, 4.6, "#ffc93c", { o: 0, s: 0, k: [...popIn(0.9 + i * 0.06), [t, {}], [t + 0.35, { x: target.x, y: target.y }]] }));
  }
  const tFull = 1.6 + fill * 0.35 + 0.3;
  const tEnd = 1.6 + b * 0.35 + 1.2;
  return {
    bg: "paper",
    dur: tEnd + 2.5,
    actors: [...actors, label(`${a} needs ${fill} more to make 10`, 30, 14, tFull), big(`10 + ${b - fill} = ${a + b}`, 50, 82, tEnd, { size: 9 })],
    captions: [
      [0, `${a} counters… and ${b} more.`],
      [1.6, `Fill up the ten frame first: ${a} needs ${fill}.`],
      [tFull + 0.8, `The other ${b - fill} start a new ten.`],
      [tEnd, `10 + ${b - fill} = ${a + b}!`],
    ],
  };
}

/** A frog hops along a number line. */
function hops(min: number, max: number, start: number, steps: { to: number; l: string }[], final: string, captions: Caps): Demo {
  const X = (v: number) => 8 + ((v - min) / (max - min)) * 84;
  const actors: Actor[] = [box(50, 64, 88, 1.2, "#1f1640"), big(String(start), X(start), 72, 0.3, { size: 3.6 })];
  const k: Kf[] = [];
  let prev = start;
  steps.forEach((s, i) => {
    const t = 1 + i * 1.6;
    const mid = (X(prev) + X(s.to)) / 2;
    k.push([t, { x: X(prev), y: 56 }], [t + 0.4, { x: mid, y: 38 }], [t + 0.8, { x: X(s.to), y: 56 }]);
    actors.push(path(`M${X(prev)} 46 Q${mid} 18 ${X(s.to)} 46`, s.l.startsWith("−") ? "#ef4444" : "#2fbf71", { stroke: 0.7, o: 0, k: fadeIn(t + 0.3) }));
    actors.push(big(s.l, mid, 20, t + 0.4, { size: 5, tc: s.l.startsWith("−") ? "#b91c1c" : "#15803d" }));
    actors.push(big(String(s.to), X(s.to), 72, t + 0.8, { size: 3.6 }));
    prev = s.to;
  });
  actors.push(em("🐸", X(start), 56, 7, { k }));
  const end = 1 + steps.length * 1.6 + 0.4;
  actors.push(big(final, 50, 84, end, { size: 7.5, tc: PURPLE }));
  return { bg: "paper", dur: end + 2.2, actors, captions };
}

/** Objects pair up; an odd one is left over. */
function pairs(n: number, e: string, odd: boolean): Demo {
  const actors: Actor[] = [];
  for (let i = 0; i < n; i++) {
    const p = Math.floor(i / 2);
    actors.push(em(e, 14 + p * 14, 36 + (i % 2) * 18, 8, { o: 0, s: 0, k: popIn(0.3 + p * 0.7 + (i % 2) * 0.15) }));
    if (i % 2 === 1) actors.push(big(String(i + 1), 14 + p * 14, 66, 0.6 + p * 0.7, { size: 5, tc: PURPLE }));
  }
  const end = 0.6 + Math.ceil(n / 2) * 0.7;
  if (odd) actors.push(ring(14 + Math.floor((n - 1) / 2) * 14, 36, 10, "#ef4444", { stroke: 3, o: 0, k: fadeIn(end) }), big(`${n}: one left over → ODD`, 50, 82, end + 0.3, { size: 6.5, tc: "#b91c1c" }));
  else actors.push(big("2, 4, 6, 8, 10!", 50, 82, end, { size: 7, tc: PURPLE }));
  return {
    bg: "paper",
    dur: end + 2.4,
    actors,
    captions: odd
      ? [
          [0, `${n} socks — let's pair them up…`],
          [end, "One sock has no partner! An odd number always leaves one over."],
        ]
      : [
          [0, "Count the socks in pairs…"],
          [0.6, "2… 4… 6… 8… 10! Counting in 2s skips every other number."],
        ],
  };
}

/** Bars made of rows; good for arrays and doubling. */
function rows(counts: { n: number; t: number; c?: string }[], e: string, labels: Actor[], final: Actor, captions: Caps, dur: number): Demo {
  const actors: Actor[] = [];
  counts.forEach((r, ri) => {
    for (let i = 0; i < r.n; i++) actors.push(em(e, 16 + i * 7.5, 20 + ri * 12, 5.5, { o: 0, s: 0, k: popIn(r.t + i * 0.05) }));
  });
  return { bg: "paper", dur, actors: [...actors, ...labels, final], captions };
}

function board(lines: string[], captions: Caps, highlightLast = true): Demo {
  const step = 1.4;
  return {
    bg: "paper",
    dur: 0.6 + lines.length * step + 2,
    actors: lines.map((l, i) => big(l, 50, 20 + i * (64 / Math.max(lines.length, 1)), 0.5 + i * step, { size: highlightLast && i === lines.length - 1 ? 9.5 : 7, tc: highlightLast && i === lines.length - 1 ? PURPLE : "#1f1640" })),
    captions,
  };
}

function pie(n: number, take: number, total: number): Demo {
  const actors: Actor[] = [];
  for (let i = 0; i < n; i++) {
    const from = (360 / n) * i;
    const to = from + 360 / n;
    const mid = ((from + to) / 2) * (Math.PI / 180);
    const taken = i < take;
    actors.push(
      path(sector(50, 34, 22, from, to), "#ffffff", {
        fill: taken ? "#ff8a3d" : "#fde68a",
        stroke: 0.8,
        o: 0,
        k: [...fadeIn(0.3 + i * 0.2), ...(taken ? ([[2.2 + i * 0.3, {}], [2.6 + i * 0.3, { x: 50 + 6 * Math.sin(mid), y: 50 - 8 * Math.cos(mid) }]] as Kf[]) : [])],
      }),
    );
  }
  return {
    bg: "paper",
    dur: 7.5,
    actors: [
      ...actors,
      label(`${total} ÷ ${n} = ${total / n} in each slice`, 50, 84, 1.4, 3.6),
      big(`${take} slices × ${total / n} = ${(total / n) * take}`, 50, 84, 3.8, { size: 7, tc: PURPLE }),
    ],
    captions: [
      [0, `Cut ${total} into ${n} equal slices: divide by the bottom number.`],
      [2.2, `Take ${take} of them: times by the top number.`],
      [3.8, `${take}⁄${n} of ${total} = ${(total / n) * take}.`],
    ],
  };
}

function polygonPath(sides: number, r = 20, cx = 50, cy = 36): string {
  return (
    Array.from({ length: sides }, (_, i) => {
      const a = (2 * Math.PI * i) / sides - Math.PI / 2 + (sides % 2 === 0 ? Math.PI / sides : 0);
      return `${i === 0 ? "M" : "L"}${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
    }).join(" ") + " Z"
  );
}

/* ───────── specific demos ───────── */
function croc(): Demo {
  return {
    bg: "paper",
    dur: 6,
    actors: [
      big("3", 22, 44, 0.3, { size: 16 }),
      big("7", 78, 44, 0.5, { size: 16 }),
      em("🐊", 50, 48, 18, { sx: -1, o: 0, k: [...fadeIn(1), [2, {}], [2.8, { x: 60 }], [3, { s: 1.15 }], [3.2, { s: 1 }], [3.4, { s: 1.15 }], [3.6, { s: 1 }]] }),
      big("CHOMP! 7 is bigger", 50, 80, 3.4, { size: 7, tc: PURPLE }),
    ],
    captions: [
      [0, "Which is bigger, 3 or 7?"],
      [1.2, "The hungry crocodile wants the biggest dinner…"],
      [3.2, "CHOMP! It eats the 7."],
    ],
  };
}

function dice(): Demo {
  const spot = (dx: number, dy: number, t: number) => atom("", 50 + dx, 46 + dy, 5, "#1f1640", { o: 0, s: 0, k: popIn(t) });
  return {
    bg: "paper",
    dur: 6,
    actors: [
      box(50, 46, 36, 48, "#ffffff", { round: 22 }),
      spot(-10, -13, 0.6),
      spot(10, -13, 0.9),
      spot(-10, 13, 1.2),
      spot(10, 13, 1.5),
      label("Four corners…", 50, 10, 1.6, 2.6),
      spot(0, 0, 2.6),
      big("…plus one in the middle = 5!", 50, 84, 2.9, { size: 6, tc: PURPLE }),
    ],
    captions: [
      [0, "Watch the dice pattern…"],
      [1.6, "Four corners…"],
      [2.6, "…plus one in the middle: that's 5, without counting!"],
    ],
  };
}

function shapes(): Demo {
  const list = [
    [3, "TRI = 3 🚲 (tricycle)"],
    [4, "QUAD = 4"],
    [6, "HEXA = 6 🐝 (honeycomb)"],
    [8, "OCTO = 8 🐙 (octopus)"],
  ] as const;
  return {
    bg: "paper",
    dur: 8,
    actors: list.flatMap(([n, text], i): Actor[] => {
      const t = 0.3 + i * 1.9;
      return [path(polygonPath(n), PURPLE, { fill: "#c4b5fd66", stroke: 1, o: 0, k: i === 3 ? fadeIn(t) : during(t, t + 1.8) }), label(text, 50, 82, t + 0.3, i === 3 ? undefined : t + 1.8)];
    }),
    captions: [
      [0, "A triangle — TRI, like a tricycle — 3 sides."],
      [2.2, "QUAD: 4 sides."],
      [4.1, "HEXA: 6 sides, like a honeycomb."],
      [6, "OCTO: 8 sides, like an octopus's legs!"],
    ],
  };
}

function fingers(n: number): Demo {
  const x = (i: number) => 14 + i * 7.6 + (i >= 5 ? 4 : 0);
  return {
    bg: "paper",
    dur: 6.5,
    actors: [
      ...Array.from({ length: 10 }, (_, i) =>
        box(x(i), 48, 5, 26, i + 1 < n ? "#3a8dff" : i + 1 === n ? "#9ca3af" : "#ffc93c", {
          round: 999,
          o: 0,
          k: [...fadeIn(0.2 + i * 0.06), ...(i + 1 === n ? ([[1.2, {}], [1.7, { sy: 0.3, y: 57 }]] as Kf[]) : [])],
        }),
      ),
      label(`Fold down finger ${n}`, x(n - 1), 20, 1.4),
      big(String(n - 1), 30, 76, 2.4, { size: 8, tc: "#1d4ed8" }),
      big(String(10 - n), 72, 76, 3, { size: 8, tc: ORANGE }),
      big(`9 × ${n} = ${9 * n}`, 50, 88, 3.6, { size: 6, tc: PURPLE }),
    ],
    captions: [
      [0, `Hold up 10 fingers for 9 × ${n}…`],
      [1.2, `Fold down finger number ${n}.`],
      [2.4, `${n - 1} fingers on the left: the tens.`],
      [3, `${10 - n} on the right: the ones. ${9 * n}!`],
    ],
  };
}

function timesTen(): Demo {
  return {
    bg: "paper",
    dur: 6,
    actors: [
      label("H", 30, 22, 0.2),
      label("T", 50, 22, 0.2),
      label("O", 70, 22, 0.2),
      tile("3", 50, 46, "#8b5cf6", { tc: "#fff", k: [[1.2, {}], [1.9, { x: 30 }]] }),
      tile("5", 70, 46, "#3a8dff", { tc: "#fff", k: [[1.2, {}], [1.9, { x: 50 }]] }),
      tile("0", 70, 46, "#9ca3af", { tc: "#fff", o: 0, s: 0, k: popIn(2.2) }),
      big("35 × 10 = 350", 50, 80, 2.8, { size: 8, tc: PURPLE }),
    ],
    captions: [
      [0, "35: 3 tens and 5 ones."],
      [1.2, "Times 10: every digit moves up one place…"],
      [2.2, "…and a zero holds the empty ones place. 350!"],
    ],
  };
}

function halveBar(): Demo {
  return {
    bg: "paper",
    dur: 6.5,
    actors: [
      box(50, 40, 80, 14, "#8b5cf6", { round: 10, k: [[2, { o: 1 }], [2.2, { o: 0 }]] }),
      big("14 × 10 = 140", 50, 40, 0.4, { size: 6, tc: "#fff", k: [[0.4, { o: 0, s: 0 }], [0.8, { o: 1, s: 1 }], [2, {}], [2.2, { o: 0 }]] }),
      box(30, 40, 39, 14, "#8b5cf6", { round: 10, o: 0, k: [[2.1, { o: 0 }], [2.2, { o: 1 }], [2.8, { x: 26, y: 62 }]] }),
      box(70, 40, 39, 14, "#c4b5fd", { round: 10, o: 0, k: [[2.1, { o: 0 }], [2.2, { o: 1 }], [2.8, { x: 74 }], [3.4, { o: 0.25 }]] }),
      big("70", 26, 62, 3, { size: 7, tc: "#fff" }),
      big("14 × 5 = half of 140 = 70", 50, 86, 3.6, { size: 6, tc: PURPLE }),
    ],
    captions: [
      [0, "14 × 10 is easy: 140."],
      [2.2, "5 is half of 10, so cut it in half…"],
      [3.6, "…14 × 5 = 70!"],
    ],
  };
}

function hundred(): Demo {
  const actors: Actor[] = [];
  for (let r = 0; r < 10; r++) {
    const blue = Math.max(0, Math.min(10, 37 - r * 10));
    const y = 14 + r * 6.4;
    if (blue > 0) actors.push(box(25 + (blue / 10) * 25, y, (blue / 10) * 50, 5.2, "#3a8dff", { round: 3, o: 0, k: fadeIn(0.3 + r * 0.15) }));
    if (blue < 10) actors.push(box(25 + (blue / 10) * 50 + ((10 - blue) / 10) * 25, y, ((10 - blue) / 10) * 50, 5.2, "#ffc93c", { round: 3, o: 0, k: fadeIn(1.8 + r * 0.15) }));
  }
  return {
    bg: "paper",
    dur: 7,
    actors: [...actors, label("37 ●", 86, 24, 0.8), label("+ 63 ●", 86, 48, 2.6), big("= 100", 86, 70, 3.6, { size: 7, tc: PURPLE })],
    captions: [
      [0, "37 squares out of 100…"],
      [1.8, "Fill up the rest: 3 more ones make the ten, then 6 more tens…"],
      [3.6, "37 + 63 = 100. Ones make 10, tens make 9!"],
    ],
  };
}

function splitHalf(): Demo {
  return {
    bg: "paper",
    dur: 7,
    actors: [
      tile("56", 50, 20, "#8b5cf6", { w: 15, tc: "#fff", k: [[1, {}], [1.3, { o: 0.25 }]] }),
      tile("50", 30, 44, "#3a8dff", { w: 14, tc: "#fff", o: 0, s: 0, k: popIn(1.2) }),
      tile("6", 70, 44, "#3a8dff", { w: 14, tc: "#fff", o: 0, s: 0, k: popIn(1.4) }),
      tile("25", 30, 66, "#ff8a3d", { w: 14, tc: "#fff", o: 0, s: 0, k: popIn(2.4) }),
      tile("3", 70, 66, "#ff8a3d", { w: 14, tc: "#fff", o: 0, s: 0, k: popIn(2.6) }),
      big("25 + 3 = 28", 50, 86, 3.6, { size: 8, tc: PURPLE }),
    ],
    captions: [
      [0, "Half of 56? Split it into 50 and 6."],
      [2.4, "Half of 50 is 25. Half of 6 is 3."],
      [3.6, "Put them back together: 28!"],
    ],
  };
}

function clock(): Demo {
  const actors: Actor[] = [ring(50, 46, 44, "#1f1640", { stroke: 4 })];
  for (let n = 1; n <= 12; n++) {
    const a = (n * 30 * Math.PI) / 180;
    actors.push(big(String(n), 50 + 18 * Math.sin(a), 46 - 24 * Math.cos(a), 0, { size: 3.4, o: 1, s: 1, k: [] }));
  }
  const hand: Kf[] = [];
  for (let s = 1; s <= 7; s++) hand.push([0.6 + s * 0.6, { r: s * 30 }]);
  actors.push(box(50, 46, 1.6, 38, "linear-gradient(#3a8dff 50%, transparent 50%)", { round: 999, k: hand }));
  for (let s = 1; s <= 7; s++) {
    const t = 0.6 + s * 0.6;
    actors.push(big(String(s * 5), 86, 46, t, { size: 9, tc: PURPLE, k: s === 7 ? popIn(t) : [[t, { o: 0, s: 0 }], [t + 0.2, { o: 1, s: 1 }], [t + 0.55, { o: 0 }]] }));
  }
  actors.push(big("35 minutes past", 50, 86, 5.2, { size: 5.6 }));
  return {
    bg: "paper",
    dur: 7.5,
    actors,
    captions: [
      [0, "Watch the long minute hand…"],
      [1.2, "Each number is 5 more minutes: 5, 10, 15, 20, 25, 30, 35!"],
      [5.2, "On the 7: 7 fives = 35 minutes past."],
    ],
  };
}

function roman(): Demo {
  return {
    bg: "paper",
    dur: 7,
    actors: [
      tile("X", 34, 22, "#8b5cf6", { tc: "#fff", k: [[1.2, {}], [1.6, { x: 26 }]] }),
      tile("I", 50, 22, "#ff8a3d", { tc: "#fff", k: [[1.2, {}], [1.6, { x: 60 }]] }),
      tile("V", 66, 22, "#ff8a3d", { tc: "#fff", k: [[1.2, {}], [1.6, { x: 74 }]] }),
      big("10", 26, 50, 2, { size: 9, tc: PURPLE }),
      big("5 − 1 = 4", 67, 50, 2.6, { size: 7, tc: ORANGE }),
      big("XIV = 10 + 4 = 14", 50, 80, 3.6, { size: 7.5 }),
    ],
    captions: [
      [0, "X I V — split it up…"],
      [2, "X is 10."],
      [2.6, "I before V means one less than five: 4."],
      [3.6, "10 + 4 = 14!"],
    ],
  };
}

function elevens(): Demo {
  return {
    bg: "paper",
    dur: 7.5,
    actors: [
      tile("6", 42, 30, "#3a8dff", { tc: "#fff", k: [[0.8, {}], [1.3, { x: 28 }], [3.6, {}], [3.9, { o: 0 }]] }),
      tile("4", 58, 30, "#3a8dff", { tc: "#fff", k: [[0.8, {}], [1.3, { x: 72 }]] }),
      tile("10", 50, 4, "#ff8a3d", { tc: "#fff", o: 0, k: [[1.6, { o: 1 }], [2.2, { y: 30 }], [3, {}], [3.4, { o: 0 }]] }),
      big("6 + 4 = 10", 50, 54, 1.8, { size: 5 }),
      tile("0", 50, 30, "#ff8a3d", { tc: "#fff", o: 0, k: fadeIn(3.3) }),
      big("+1", 40, 18, 3.2, { size: 5, tc: "#b91c1c", k: [[3.2, { o: 0, s: 0 }], [3.4, { o: 1, s: 1 }], [3.8, { x: 28, y: 22 }], [4, { o: 0 }]] }),
      tile("7", 28, 30, "#8b5cf6", { tc: "#fff", o: 0, k: fadeIn(3.9) }),
      big("64 × 11 = 704", 50, 80, 4.6, { size: 8, tc: PURPLE }),
    ],
    captions: [
      [0, "64 × 11: pull the digits apart…"],
      [1.6, "…and put their sum in the middle: 6 + 4 = 10."],
      [3.2, "Too big! Carry the 1 to the front: 7, 0, 4."],
      [4.6, "64 × 11 = 704!"],
    ],
  };
}

function doubleDouble(): Demo {
  return rows(
    [
      { n: 6, t: 0.3 },
      { n: 6, t: 1.4 },
      { n: 6, t: 2.8 },
      { n: 6, t: 2.9 },
    ],
    "🍪",
    [label("Double: 12", 82, 26, 1.8), label("Double again: 24", 82, 50, 3.4)],
    big("6 × 4 = 24", 50, 84, 4, { size: 8, tc: PURPLE }),
    [
      [0, "6 cookies…"],
      [1.4, "Double them: 12."],
      [2.8, "Double again: 24. Times 4 is just double, double!"],
    ],
    6.5,
  );
}

function timesThree(): Demo {
  return rows(
    [
      { n: 7, t: 0.3 },
      { n: 7, t: 0.6 },
      { n: 7, t: 2.2 },
    ],
    "🍬",
    [label("Double 7 = 14", 82, 26, 1.2), label("+ one more 7", 82, 44, 2.6)],
    big("14 + 7 = 21", 50, 78, 3.4, { size: 8, tc: PURPLE }),
    [
      [0, "7 × 3: start with two rows — that's double 7, 14."],
      [2.2, "Add one more row of 7…"],
      [3.4, "…14 + 7 = 21!"],
    ],
    6,
  );
}

function from1000(): Demo {
  const digit = (from: string, to: string, x: number, t: number, rule: string): Actor[] => [
    tile(from, x, 26, "#9ca3af", { tc: "#fff" }),
    tile(to, x, 60, "#8b5cf6", { tc: "#fff", o: 0, s: 0, k: popIn(t) }),
    big(rule, x, 43, t - 0.2, { size: 3.2, tc: ORANGE }),
  ];
  return {
    bg: "paper",
    dur: 7,
    actors: [...digit("3", "6", 30, 1, "from 9"), ...digit("6", "3", 50, 2, "from 9"), ...digit("8", "2", 70, 3, "from 10"), big("1000 − 368 = 632", 50, 84, 4, { size: 7, tc: PURPLE })],
    captions: [
      [0, "1000 − 368: take every digit from 9…"],
      [1, "9 − 3 = 6, 9 − 6 = 3…"],
      [3, "…and the last from 10: 10 − 8 = 2."],
      [4, "632 — no borrowing needed!"],
    ],
  };
}

function swapPercent(): Demo {
  return {
    bg: "paper",
    dur: 6,
    actors: [
      tile("8%", 30, 32, "#8b5cf6", { w: 16, tc: "#fff", k: [[1.2, {}], [2, { x: 70 }]] }),
      big("of", 50, 32, 0.2, { size: 5 }),
      tile("50", 70, 32, "#3a8dff", { w: 16, tc: "#fff", k: [[1.2, {}], [2, { x: 30 }]] }),
      label("Swap them!", 50, 12, 1),
      big("50% of 8 = half of 8 = 4", 50, 66, 2.6, { size: 6.4, tc: PURPLE }),
    ],
    captions: [
      [0, "8% of 50 looks hard…"],
      [1.2, "Swap the numbers round…"],
      [2.6, "…50% of 8 is just half of 8: 4! Same answer."],
    ],
  };
}

function digitSum(): Demo {
  return {
    bg: "paper",
    dur: 7,
    actors: [
      tile("4", 34, 26, "#3a8dff", { tc: "#fff", k: [[1, {}], [1.6, { x: 44, y: 52 }], [1.8, { o: 0 }]] }),
      tile("5", 50, 26, "#3a8dff", { tc: "#fff", k: [[1, {}], [1.6, { y: 52 }], [1.8, { o: 0 }]] }),
      tile("6", 66, 26, "#3a8dff", { tc: "#fff", k: [[1, {}], [1.6, { x: 56, y: 52 }], [1.8, { o: 0 }]] }),
      tile("15", 50, 52, "#ff8a3d", { tc: "#fff", o: 0, s: 0, k: [...popIn(1.8), [3, {}], [3.3, { o: 0 }]] }),
      tile("6", 50, 52, "#2fbf71", { tc: "#fff", o: 0, s: 0, k: popIn(3.3) }),
      big("456 is divisible by 3 ✔", 50, 82, 3.9, { size: 6.4, tc: PURPLE }),
    ],
    captions: [
      [0, "Is 456 divisible by 3? Add up the digits…"],
      [1.8, "4 + 5 + 6 = 15…"],
      [3.3, "…1 + 5 = 6. That's in the 3 times table, so yes!"],
    ],
  };
}

function coins(): Demo {
  return {
    bg: "paper",
    dur: 6.5,
    actors: [
      ...[0, 1, 2, 3].flatMap((i): Actor[] => [em("🪙", 20 + i * 20, 34, 12, { o: 0, s: 0, k: popIn(0.4 + i * 0.5) }), big(String((i + 1) * 25), 20 + i * 20, 52, 0.6 + i * 0.5, { size: 5, tc: ORANGE })]),
      label("4 quarters = 100", 50, 12, 2.6),
      big("16 × 25 = 1600 ÷ 4 = 400", 50, 80, 3.4, { size: 6.4, tc: PURPLE }),
    ],
    captions: [
      [0, "Four 25s make 100 — like four quarters of a pound or dollar."],
      [2.6, "So × 25 is the same as × 100 then ÷ 4."],
      [3.4, "16 × 25 = 1600 ÷ 4 = 400."],
    ],
  };
}

function roundAdjust(): Demo {
  const actors: Actor[] = [];
  for (let r = 0; r < 7; r++) {
    actors.push(box(46.5, 16 + r * 8, 57, 5.4, "#8b5cf6", { round: 4, o: 0, k: fadeIn(0.2 + r * 0.1) }));
    actors.push(box(78, 16 + r * 8, 2.8, 5.4, "#ef4444", { round: 4, o: 0, k: [...fadeIn(0.2 + r * 0.1), [2.2, { o: 1 }], [2.8, { o: 0, x: 92 }]] }));
  }
  return {
    bg: "paper",
    dur: 6.5,
    actors: [...actors, label("7 rows of 20 = 140", 50, 76, 1.2, 2.6), big("140 − 7 = 133 = 7 × 19", 50, 82, 3, { size: 6.4, tc: PURPLE })],
    captions: [
      [0, "7 × 19? Pretend it's 7 × 20: 140."],
      [2.2, "Each row had one too many — take 7 away…"],
      [3, "…140 − 7 = 133!"],
    ],
  };
}

function doubleHalve(): Demo {
  return {
    bg: "paper",
    dur: 7,
    actors: [
      box(50, 44, 20, 48, "#8b5cf6", { round: 6, k: [[1.4, {}], [2.2, { sx: 2, sy: 0.5 }], [3.4, {}], [4.2, { sx: 4, sy: 0.25 }]] }),
      label("16 × 25", 50, 80, 0.3, 2),
      label("8 × 50 (halve one, double the other)", 50, 80, 2.2, 4),
      big("4 × 100 = 400", 50, 80, 4.3, { size: 8, tc: PURPLE }),
    ],
    captions: [
      [0, "16 × 25 is a rectangle of 400 squares."],
      [1.4, "Halve one side, double the other: 8 × 50 — same area!"],
      [3.4, "Again: 4 × 100. Easy — 400!"],
    ],
  };
}

function cookieHalves(): Demo {
  return {
    bg: "paper",
    dur: 6.5,
    actors: [
      ...[0, 1, 2, 3].flatMap((i): Actor[] => [
        em("🍪", 20 + i * 20, 34, 12, { k: [[1.4, {}], [1.6, { o: 0 }]] }),
        em("🍪", 20 + i * 20, 34, 7, { o: 0, f: "brightness(0.95)", k: [[1.5, { o: 1 }], [2.1, { x: 15 + i * 20, y: 50 }]] }),
        em("🍪", 20 + i * 20, 34, 7, { o: 0, f: "brightness(0.95)", k: [[1.5, { o: 1 }], [2.1, { x: 25 + i * 20, y: 50 }]] }),
      ]),
      label("4 cookies", 50, 12, 0.3, 1.4),
      label("Cut into halves: 8 halves!", 50, 12, 2.2),
      big("4 ÷ 0.5 = 8 → ÷ 0.5 is × 2", 50, 80, 3, { size: 6.4, tc: PURPLE }),
    ],
    captions: [
      [0, "4 cookies. How many halves fit in them?"],
      [1.5, "Cut each one in half…"],
      [2.2, "8 halves! Dividing by 0.5 doubles the number."],
    ],
  };
}

function quarterPie(): Demo {
  return {
    bg: "paper",
    dur: 6.5,
    actors: [
      ...[0, 1, 2, 3].map((i) => path(sector(50, 34, 22, i * 90, i * 90 + 90), "#ffffff", { fill: i === 0 ? "#ff8a3d" : "#fde68a", stroke: 0.8, o: 0, k: i === 0 ? [...fadeIn(0.3), [1.8, {}], [2.4, { x: 55, y: 44 }]] : fadeIn(0.3 + i * 0.2) })),
      label("¼ of the pie", 80, 20, 2),
      big("¼ = 25 out of 100 = 25%", 50, 80, 2.8, { size: 6.4, tc: PURPLE }),
    ],
    captions: [
      [0, "Cut a pie into 4 equal parts."],
      [1.8, "One part is a quarter…"],
      [2.8, "…which is 25 out of every 100: 25%."],
    ],
  };
}

function angleSum(): Demo {
  return {
    bg: "paper",
    dur: 7,
    actors: [
      path("M30 54 L70 54 L44 18 Z", PURPLE, { fill: "#c4b5fd55", stroke: 1 }),
      atom("a", 31, 70, 7, "#ef4444", { tc: "#fff", k: [[1.4, {}], [2.4, { x: 40, y: 88 }]] }),
      atom("b", 68, 70, 7, "#3a8dff", { tc: "#fff", k: [[1.4, {}], [2.4, { x: 60, y: 88 }]] }),
      atom("c", 44, 28, 7, "#2fbf71", { tc: "#fff", k: [[1.4, {}], [2.4, { x: 50, y: 82 }]] }),
      box(50, 92, 60, 1, "#1f1640", { o: 0, k: fadeIn(2.4) }),
      label("Tear off the 3 corners…", 76, 14, 0.6, 2.4),
      label("…they make a straight line: 180°!", 70, 14, 2.8),
    ],
    captions: [
      [0, "Tear the three corners off any triangle…"],
      [1.4, "…and line them up."],
      [2.8, "They fit exactly on a straight line: 180°!"],
    ],
  };
}

function triangleArea(): Demo {
  return {
    bg: "paper",
    dur: 6,
    actors: [
      box(50, 44, 50, 46, "#bfdbfe", { round: 4, k: [[2.4, {}], [3, { o: 0.25 }]] }),
      path("M25 50.25 L75 50.25 L25 15.75 Z", "#1f1640", { fill: "#8b5cf6", stroke: 0.8, o: 0, k: fadeIn(1.6) }),
      path("M25 15.75 L75 50.25", "#1f1640", { stroke: 1, o: 0, k: fadeIn(1) }),
      label("Rectangle: 8 × 5 = 40", 50, 12, 0.3, 2.2),
      label("The triangle is exactly half", 50, 12, 2.4),
      big("½ × 8 × 5 = 20 cm²", 50, 82, 3.2, { size: 7, tc: PURPLE }),
    ],
    captions: [
      [0, "A rectangle, 8 by 5: area 40."],
      [1, "Cut it corner to corner…"],
      [2.4, "…each triangle is exactly half: 20!"],
    ],
  };
}

function diffSquares(): Demo {
  return {
    bg: "paper",
    dur: 7,
    actors: [
      box(46, 44, 40, 53.3, "#8b5cf6", { round: 4, k: [[3, {}], [4, { sx: 1.375, sy: 0.625 }]] }),
      box(58.75, 61, 15, 20, "#fff8ec", { round: 2, o: 0, k: [...fadeIn(1), [2.8, { o: 1 }], [3, { o: 0 }]] }),
      label("8² = 64", 30, 10, 0.3),
      label("take away 3² = 9", 70, 10, 1.2),
      label("→ a rectangle (8 + 3) × (8 − 3)", 50, 82, 3.6, undefined, { size: 3 }),
      big("64 − 9 = 11 × 5 = 55", 50, 92, 4.4, { size: 5.6, tc: PURPLE }),
    ],
    captions: [
      [0, "A big square: 8 × 8 = 64."],
      [1, "Cut out a small square: 3 × 3 = 9."],
      [3, "The rest rearranges into a rectangle: 11 by 5!"],
      [4.4, "a² − b² = (a + b)(a − b)."],
    ],
  };
}

function moneyDoubling(): Demo {
  return {
    bg: "paper",
    dur: 7,
    actors: [
      em("💰", 18, 50, 12, { o: 0, s: 0, k: popIn(0.3) }),
      label("Today", 18, 70, 0.4),
      ...[0, 1].map((i) => em("💰", 44 + i * 6, 50, 10, { o: 0, s: 0, k: popIn(1.6 + i * 0.15) })),
      label("12 years", 47, 70, 1.8),
      ...[0, 1, 2, 3].map((i) => em("💰", 72 + (i % 2) * 10, 42 + Math.floor(i / 2) * 14, 9, { o: 0, s: 0, k: popIn(3 + i * 0.15) })),
      label("24 years", 77, 76, 3.2),
      big("6% a year: 72 ÷ 6 = 12 years to double", 50, 16, 4, { size: 5, tc: PURPLE }),
    ],
    captions: [
      [0, "Save some money at 6% a year…"],
      [1.6, "72 ÷ 6 = 12: after 12 years it has doubled."],
      [3, "After 24 years it's doubled again!"],
    ],
  };
}

function sqrtLine(): Demo {
  const X = (v: number) => 12 + ((v - 49) / 15) * 76;
  return {
    bg: "paper",
    dur: 6,
    actors: [
      box(50, 56, 80, 1.2, "#1f1640"),
      big("49 = 7²", X(49), 68, 0.3, { size: 4.4 }),
      big("64 = 8²", X(64), 68, 0.6, { size: 4.4 }),
      em("📍", X(50), 48, 7, { o: 0, k: [...fadeIn(1.4), [1.4, { x: X(57) }], [2.4, { x: X(50) }]] }),
      big("50", X(50), 38, 2.4, { size: 4.4, tc: ORANGE }),
      big("√50 ≈ 7.1 (just past 7)", 50, 84, 3, { size: 6.4, tc: PURPLE }),
    ],
    captions: [
      [0, "√50 lies between two square numbers: 49 and 64."],
      [1.4, "50 is right next to 49…"],
      [3, "…so √50 is just a bit more than 7: about 7.1."],
    ],
  };
}

function sinBars(): Demo {
  const vals = [0, 1, 2, 3, 4];
  return {
    bg: "paper",
    dur: 7,
    actors: vals.flatMap((v, i): Actor[] => {
      const h = Math.sqrt(v) * 20;
      const x = 18 + i * 16;
      const t = 0.4 + i * 0.6;
      return [
        box(x, 74 - h / 2, 9, Math.max(h, 0.8), "#8b5cf6", { round: 4, o: 0, k: fadeIn(t) }),
        big(`${[0, 30, 45, 60, 90][i]}°`, x, 82, t, { size: 3.4 }),
        big(`√${v}⁄2`, x, 74 - h - 6, t + 0.2, { size: 3.6, tc: PURPLE }),
      ];
    }),
    captions: [
      [0, "sin 0°, 30°, 45°, 60°, 90°…"],
      [0.6, "…is just √0, √1, √2, √3, √4, all over 2."],
      [3.6, "The pattern climbs to √4 ⁄ 2 = 1 at 90°."],
    ],
  };
}

function priceBar(): Demo {
  return {
    bg: "paper",
    dur: 6.5,
    actors: [
      box(50, 40, 80, 14, "#3a8dff", { round: 8, k: [[1.6, {}], [2.6, { sx: 0.8 }]] }),
      big("£100", 50, 40, 0.3, { size: 6, tc: "#fff", k: [[0.3, { o: 0, s: 0 }], [0.6, { o: 1, s: 1 }], [1.6, {}], [2, { o: 0 }]] }),
      big("£80", 50, 40, 2.6, { size: 6, tc: "#fff" }),
      label("20% off → you pay 80% → × 0.8", 50, 64, 1.6),
      big("One multiplication: £100 × 0.8 = £80", 50, 82, 3.4, { size: 5.4, tc: PURPLE }),
    ],
    captions: [
      [0, "A £100 jacket with 20% off…"],
      [1.6, "You still pay 80% — so just multiply by 0.8."],
      [3.4, "£100 × 0.8 = £80, in one step!"],
    ],
  };
}

function nearHundred(): Demo {
  return board(["97 × 96", "gaps: 3 and 4", "97 − 4 = 93", "3 × 4 = 12", "→ 9312"], [
    [0, "97 × 96: how far is each below 100? 3 and 4."],
    [2.4, "Cross-subtract: 97 − 4 = 93 — the front."],
    [4.6, "Multiply the gaps: 3 × 4 = 12 — the back. 9312!"],
  ]);
}

function polygonSum(): Demo {
  return {
    bg: "paper",
    dur: 7,
    actors: [
      path(polygonPath(6, 22, 50, 34), PURPLE, { fill: "#c4b5fd44", stroke: 1 }),
      ...[1, 2, 3].map((i) => {
        const a1 = -Math.PI / 2 + Math.PI / 6;
        const a2 = a1 + (2 * Math.PI * (i + 1)) / 6;
        return path(`M${50 + 22 * Math.cos(a1)} ${34 + 22 * Math.sin(a1)} L${50 + 22 * Math.cos(a2)} ${34 + 22 * Math.sin(a2)}`, ORANGE, { stroke: 0.9, o: 0, k: fadeIn(0.8 + i * 0.5) });
      }),
      label("6 sides → 4 triangles", 50, 84, 2.6, 4),
      big("4 × 180° = 720°", 50, 84, 4.2, { size: 7, tc: PURPLE }),
    ],
    captions: [
      [0, "A hexagon has 6 sides."],
      [1, "From one corner, cut it into triangles…"],
      [2.6, "6 − 2 = 4 triangles."],
      [4.2, "4 × 180° = 720°: all the inside angles added up."],
    ],
  };
}

function pythag(): Demo {
  return {
    bg: "paper",
    dur: 7,
    actors: [
      path("M40 27 L40 42 L60 42 Z", "#1f1640", { stroke: 1, fill: "#ffffff" }),
      box(32.5, 46, 15, 20, "#3a8dff", { round: 2, o: 0, k: fadeIn(0.6) }),
      big("9", 32.5, 46, 0.8, { size: 5, tc: "#fff" }),
      box(50, 69.3, 20, 26.7, "#2fbf71", { round: 2, o: 0, k: fadeIn(1.4) }),
      big("16", 50, 69.3, 1.6, { size: 5, tc: "#fff" }),
      box(57.5, 32.7, 25, 33.3, "#ff8a3d", { r: -36.87, round: 2, o: 0, k: fadeIn(2.4) }),
      big("25", 57.5, 32.7, 2.6, { size: 6, tc: "#fff" }),
      big("9 + 16 = 25 → 3-4-5!", 82, 76, 3.4, { size: 4.4, tc: PURPLE }),
    ],
    captions: [
      [0, "A right triangle with sides 3 and 4…"],
      [0.8, "Squares on the short sides: 9 and 16."],
      [2.4, "The square on the longest side: 25 — exactly 9 + 16!"],
      [3.4, "So the long side is 5. Remember 3-4-5!"],
    ],
  };
}

function gauss(): Demo {
  const actors: Actor[] = [];
  for (let i = 1; i <= 10; i++) {
    const x = 18 + (i - 1) * 6.4;
    actors.push(box(x, 72 - (i * 4.4) / 2, 5.4, i * 4.4, "#8b5cf6", { round: 2, o: 0, k: fadeIn(0.2 + i * 0.08) }));
    const h2 = (11 - i) * 4.4;
    actors.push(box(x, 27.6 + h2 / 2 - 20, 5.4, h2, "#ffc93c", { round: 2, o: 0, k: [[1.8, { o: 0 }], [2.1, { o: 1 }], [2.8, { y: 27.6 + h2 / 2 }]] }));
  }
  return {
    bg: "paper",
    dur: 7,
    actors: [...actors, label("1 + 2 + … + 10", 86, 60, 0.8), label("+ the same, flipped", 86, 30, 2.4), big("10 × 11 ÷ 2 = 55", 50, 86, 3.4, { size: 6.4, tc: PURPLE })],
    captions: [
      [0, "1 + 2 + 3 … + 10 makes a staircase."],
      [1.8, "Flip a copy on top — every column is 11 tall!"],
      [3.4, "10 columns × 11 = 110, half of that is 55."],
    ],
  };
}

function parabola(): Demo {
  return {
    bg: "paper",
    dur: 7.5,
    actors: [
      box(50, 60, 90, 0.9, "#1f1640"),
      path("M22 0 Q50 110 78 0", PURPLE, { stroke: 1.2, k: [[2, { y: 50 }], [2.6, { y: 36.7 }], [4.2, {}], [4.8, { y: 26.7 }]] }),
      atom("", 36, 60, 3.4, "#ef4444", { o: 0, k: during(0.6, 2.2) }),
      atom("", 64, 60, 3.4, "#ef4444", { o: 0, k: during(0.6, 2.2) }),
      atom("", 50, 60, 3.4, "#ef4444", { o: 0, k: during(2.8, 4.4) }),
      label("b² − 4ac > 0 → 2 roots", 50, 10, 0.6, 2.2),
      label("b² − 4ac = 0 → 1 root", 50, 10, 2.8, 4.4),
      label("b² − 4ac < 0 → no real roots", 50, 10, 5),
    ],
    captions: [
      [0, "If b² − 4ac is positive, the curve crosses the x-axis twice."],
      [2.8, "If it's zero, it just touches: one root."],
      [5, "If it's negative, it misses completely: no real roots."],
    ],
  };
}

function indexTiles(): Demo {
  const twos = (n: number, x0: number, t: number, to: number): Actor[] =>
    Array.from({ length: n }, (_, i) => tile("2", x0 + i * 8, 30, "#8b5cf6", { w: 7, tc: "#fff", o: 0, s: 0, k: [...popIn(t + i * 0.12), [2, {}], [2.8, { x: to + i * 8, y: 56 }]] }));
  return {
    bg: "paper",
    dur: 7,
    actors: [...twos(3, 14, 0.3, 26), big("×", 44, 30, 0.7, { size: 6, k: [[0.7, { o: 0, s: 0 }], [1, { o: 1, s: 1 }], [2, {}], [2.4, { o: 0 }]] }), ...twos(4, 54, 0.9, 50), label("2³ × 2⁴", 50, 12, 1.2, 2.6), big("seven 2s = 2⁷", 50, 82, 3, { size: 8, tc: PURPLE })],
    captions: [
      [0, "2³ is three 2s multiplied; 2⁴ is four 2s."],
      [2, "Put them all together…"],
      [3, "…seven 2s: 2⁷. Multiply → add the powers!"],
    ],
  };
}

export const MATHS_DEMOS: Record<string, () => Demo> = {
  "count-on": () =>
    combine(5, 2, "🍎", [
      [0, "Start with the BIG group: 5 apples."],
      [1.8, "Count on the little group: 6… 7!"],
      [3.4, "2 + 5 = 7 — no need to count from 1."],
    ], "5 + 2 = 7"),
  doubles: () =>
    combine(3, 3, "🍓", [
      [0, "3 strawberries…"],
      [1.8, "…and 3 more — twins!"],
      [3.8, "3 + 3 = 6."],
    ]),
  "hand-of-five": () =>
    combine(3, 2, "⭐", [
      [0, "3 stars…"],
      [1.8, "…and 2 more…"],
      [3.4, "…make a whole hand: 5!"],
    ]),
  "dice-faces": dice,
  "one-more-less": () =>
    combine(4, 1, "🐣", [
      [0, "4 chicks…"],
      [1.8, "One more hatches!"],
      [2.8, "One more than 4 is 5."],
    ]),
  "skip-twos": () => pairs(10, "🧦", false),
  "bigger-number": croc,
  "shape-sides": shapes,
  "zero-hero": () =>
    combine(4, 0, "🍪", [
      [0, "4 cookies…"],
      [1, "Add zero cookies…"],
      [2.4, "Still 4! Zero changes nothing."],
    ]),
  "hand-of-ten": () =>
    combine(7, 3, "🟡", [
      [0, "7 fingers up…"],
      [1.8, "3 more to fill both hands…"],
      [3.8, "7 + 3 = 10!"],
    ]),
  "make-ten": () => tenFrame(8, 5),
  "near-doubles": () =>
    combine(6, 7, "🧦", [
      [0, "6 socks…"],
      [1.8, "…and 7 more. That's double 6, plus one extra…"],
      [5.8, "12 + 1 = 13!"],
    ]),
  "add-nine": () =>
    hops(40, 60, 47, [
      { to: 57, l: "+10" },
      { to: 56, l: "−1" },
    ], "47 + 9 = 56", [
      [0, "47 + 9? Jump 10 instead — it's easy."],
      [1, "47 + 10 = 57…"],
      [2.6, "…one too many, so step back 1: 56!"],
    ]),
  "nine-fingers": () => fingers(4),
  "times-ten": timesTen,
  "times-five": halveBar,
  "bonds-100": hundred,
  halving: splitHalf,
  "take-nine": () =>
    hops(40, 60, 53, [
      { to: 43, l: "−10" },
      { to: 44, l: "+1" },
    ], "53 − 9 = 44", [
      [0, "53 − 9? Jump back 10 instead…"],
      [1, "53 − 10 = 43…"],
      [2.6, "…that took 1 too many, so step forward 1: 44!"],
    ]),
  "even-odd": () => pairs(7, "🧦", true),
  "times-three": timesThree,
  "count-up": () =>
    hops(30, 70, 38, [
      { to: 40, l: "+2" },
      { to: 62, l: "+22" },
    ], "62 − 38 = 2 + 22 = 24", [
      [0, "62 − 38? Count UP from 38 like a shopkeeper."],
      [1, "38 to 40 is 2…"],
      [2.6, "…40 to 62 is 22. Altogether 24!"],
    ]),
  "clock-fives": clock,
  "roman-numerals": roman,
  "times-eleven": elevens,
  "double-double": doubleDouble,
  "from-1000": from1000,
  "square-five": () =>
    board(["35²", "3 × 4 = 12", "then 25 on the end", "→ 1225"], [
      [0, "35 squared: take the first digit, 3."],
      [1.9, "Times the next number up: 3 × 4 = 12."],
      [3.3, "Stick 25 on the end…"],
      [4.7, "1225!"],
    ]),
  "percent-swap": swapPercent,
  "divisible-3": digitSum,
  "times-25": coins,
  "divide-five": () =>
    board(["85 ÷ 5", "double: 170", "÷ 10: 17"], [
      [0, "85 ÷ 5…"],
      [1.9, "Double it: 170."],
      [3.3, "Divide by 10: 17!"],
    ]),
  "fraction-of": () => pie(4, 3, 36),
  "round-adjust": roundAdjust,
  "double-halve": doubleHalve,
  "decimal-multiply": cookieHalves,
  "fdp-facts": quarterPie,
  "angle-facts": angleSum,
  "triangle-area": triangleArea,
  "diff-squares": diffSquares,
  "square-near-100": () =>
    board(["97²", "3 below 100", "97 − 3 = 94", "3² = 09", "→ 9409"], [
      [0, "97 squared: it's 3 below 100."],
      [2.4, "Take 3 off: 94 — the front."],
      [4.6, "3 squared is 9 — written 09 at the back. 9409!"],
    ]),
  "rule-72": moneyDoubling,
  "sqrt-estimate": sqrtLine,
  "sin-pattern": sinBars,
  "percent-multipliers": priceBar,
  "factor-pair": () =>
    board(["x² + 7x + 12", "× to 12: 1·12, 2·6, 3·4", "+ to 7: 3 + 4 ✔", "(x + 3)(x + 4)"], [
      [0, "Factorise x² + 7x + 12."],
      [1.9, "Which pairs multiply to 12?"],
      [3.3, "Which pair adds to 7? 3 and 4!"],
      [4.7, "(x + 3)(x + 4)."],
    ]),
  "near-100": nearHundred,
  "nines-check": () =>
    board(["23 × 41 = 953?", "23 → 5 · 41 → 5", "5 × 5 = 25 → 7", "953 → 17 → 8 ✘"], [
      [0, "Is 23 × 41 = 953? Shrink each number to one digit."],
      [1.9, "2 + 3 = 5, 4 + 1 = 5."],
      [3.3, "5 × 5 = 25, and 2 + 5 = 7."],
      [4.7, "953 → 17 → 8. 7 isn't 8, so it's definitely wrong!"],
    ]),
  "index-laws": indexTiles,
  "polygon-angles": polygonSum,
  "pythag-triples": pythag,
  "gauss-sum": gauss,
  discriminant: parabola,
};
