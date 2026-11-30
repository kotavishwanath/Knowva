import { atom, big, box, during, em, fadeIn, fadeOut, label, path, popIn, ring, tile, type Actor, type Demo, type Kf } from "./demo-kit";

/* ───────── shared pieces ───────── */
const bubbles = (xs: number[], y: number, t: number, until?: number): Actor[] =>
  xs.map((x, i) => em("🫧", x, y, 4, { o: 0, k: until ? during(t + i * 0.15, until) : fadeIn(t + i * 0.15), loop: "rise", loopDur: 1.4 + (i % 3) * 0.35, loopDelay: i * 0.3 }));
const drops = (xs: number[], y: number, t: number, until?: number): Actor[] =>
  xs.map((x, i) => em("💧", x, y, 4, { o: 0, k: until ? during(t, until) : fadeIn(t), loop: "fall", loopDur: 0.9 + (i % 3) * 0.2, loopDelay: i * 0.25 }));
const flipCar = (e: string, x: number, y: number, size: number, k: Kf[], rest: Partial<Actor> = {}): Actor => em(e, x, y, size, { sx: -1, k, ease: "linear", ...rest });

/** Points around a rectangle loop for “electrons”. */
function electrons(tOn: number, tEnd: number, side: number, n = 4): Actor[] {
  const corners = [
    [18, 24],
    [82, 24],
    [82, 64],
    [18, 64],
  ] as const;
  return Array.from({ length: n }, (_, i) => {
    const k: Kf[] = [[tOn - 0.01, { o: 0 }]];
    let t = tOn;
    let c = i % 4;
    k.push([t, { o: 1, x: corners[c][0], y: corners[c][1] }]);
    while (t + side <= tEnd) {
      c = (c + 1) % 4;
      t += side;
      k.push([t, { x: corners[c][0], y: corners[c][1] }]);
    }
    return box(corners[i % 4][0], corners[i % 4][1], 2, 2.7, "#3a8dff", { round: 999, o: 0, k, ease: "linear", z: 3 });
  });
}

/* ───────── physics ───────── */
function pushPull(): Demo {
  return {
    bg: "sky",
    dur: 7,
    actors: [
      em("🧍", 50, 54, 20),
      em("🛒", 63, 60, 13, { k: [[0.8, {}], [2.5, { x: 90 }]] }),
      em("👉", 58, 44, 7, { o: 0, k: [...fadeIn(0.5), [1.4, { x: 66 }], ...fadeOut(2.6)] }),
      label("PUSH = away from you 👉", 70, 16, 1.2, 3.6),
      em("🧸", 14, 62, 11, { k: [[3.8, {}], [5.6, { x: 37 }]] }),
      em("👈", 42, 44, 7, { o: 0, k: [...fadeIn(3.6), [4.6, { x: 36 }], ...fadeOut(5.9)] }),
      label("PULL = towards you 👈", 30, 16, 4.4),
    ],
    captions: [
      [0, "A push moves things AWAY from you…"],
      [3.7, "…a pull brings them TOWARDS you."],
    ],
  };
}

function floatSink(numbers = false): Demo {
  return {
    bg: "sky",
    dur: 8,
    actors: [
      box(50, 74, 78, 46, "#3a8dff59", { round: 18 }),
      box(50, 51.6, 78, 1.2, "#ffffffbb"),
      em("🦆", 34, 10, 12, { k: [[0.6, {}], [1.8, { y: 47 }], [2.3, { y: 50 }], [2.8, { y: 47.5 }]] }),
      em("🪨", 66, 10, 11, { k: [[3, {}], [4, { y: 47 }], [5.8, { y: 86 }]] }),
      label(numbers ? "30 g ÷ 100 cm³ = 0.3 < 1 → FLOATS" : "Light for its size → FLOATS ⬆️", 32, 28, 2.4),
      label(numbers ? "270 g ÷ 100 cm³ = 2.7 > 1 → SINKS" : "Heavy for its size → SINKS ⬇️", 68, 38, 5.4),
    ],
    captions: [
      [0, "Drop a rubber duck in the water…"],
      [2, "Light for its size, so it floats!"],
      [3.1, "Now a stone…"],
      [5, "Heavy for its size, so it sinks."],
    ],
  };
}

function magnetPick(electro = false): Demo {
  const items = [
    ["📎", 18, true],
    ["🧸", 34, false],
    ["🔩", 50, true],
    ["🍌", 66, false],
    ["🥄", 82, true],
  ] as const;
  const t0 = 0.6;
  const t1 = 3.8;
  const at = (x: number) => t0 + ((x - 6) / 88) * (t1 - t0);
  const actors: Actor[] = [box(50, 82, 88, 7, "#c08a52", { round: 10 })];
  let stack = 0;
  for (const [e, x, mag] of items) {
    const t = at(x);
    if (mag) {
      const dy = 31 + stack * 5;
      stack++;
      const k: Kf[] = [[t, {}], [t + 0.25, { y: dy, x: x + 3 }], [t1, { x: 92, y: dy }]];
      if (electro) k.push([5, {}], [5.6, { y: 72 }]);
      actors.push(em(e, x, 72, 8, { k, ease: "ease-out", z: 2 }));
    } else
      actors.push(
        em(e, x, 72, 8, {
          k: [
            [t, { r: 0 }],
            [t + 0.12, { r: -12 }],
            [t + 0.24, { r: 12 }],
            [t + 0.36, { r: 0 }],
          ],
        }),
      );
  }
  actors.push(em("🧲", 6, 18, 13, { k: [[t0, {}], [t1, { x: 94 }]], ease: "linear", z: 3 }));
  if (electro) {
    actors.push(em("🔋", 6, 8, 6, { k: [[t0, {}], [t1, { x: 94 }]], ease: "linear", z: 3 }), label("⚡ Current OFF → they drop!", 50, 50, 5));
  }
  actors.push(label("Iron & steel stick! Teddy & banana don't.", 50, 50, 4, electro ? 4.9 : undefined));
  return {
    bg: "lab",
    dur: electro ? 7.5 : 6.5,
    actors,
    captions: electro
      ? [
          [0, "An electromagnet: current flowing through a coil…"],
          [1, "CLICK! Steel things jump up"],
          [5, "Switch the current off — no magnet, they drop!"],
        ]
      : [
          [0, "Slide a magnet over the tray…"],
          [1, "CLICK! Steel things jump up"],
          [4, "Teddy and banana stay put — they're not iron or steel."],
        ],
  };
}

function poles(): Demo {
  return {
    bg: "lab",
    dur: 7,
    actors: [
      { kind: "bar", e: "NS", x: 28, y: 32, w: 22, h: 10 },
      { kind: "bar", e: "NS", x: 76, y: 32, w: 22, h: 10, k: [[0.6, {}], [1.6, { x: 50.5 }]], ease: "ease-in" },
      label("Different poles PULL together 🤝", 50, 12, 1.8),
      { kind: "bar", e: "NS", x: 28, y: 64, w: 22, h: 10 },
      { kind: "bar", e: "SN", x: 76, y: 64, w: 22, h: 10, k: [[3.2, {}], [4.2, { x: 57 }], [4.7, { x: 80 }]], ease: "ease-out" },
      label("Same poles PUSH apart ↔️", 50, 46, 4.6),
    ],
    captions: [
      [0, "South meets north…"],
      [1.7, "Opposites attract — SNAP!"],
      [3.2, "Now south meets south…"],
      [4.6, "Like poles repel — they push apart!"],
    ],
  };
}

function shadow(side = false): Demo {
  return {
    bg: "night",
    dur: 7,
    actors: [
      box(91, 50, 8, 80, "#fff8ec", { round: 6 }),
      path("M14 41 L87 8 L87 68 Z", "transparent", { fill: "#ffc93c30" }),
      em("🔦", 9, 55, 10, { sx: -1 }),
      box(91, 55, 6, 16, "#1f1640", {
        round: 10,
        k: [
          [1, {}],
          [3.4, { sy: 2.6 }],
          [4.4, {}],
          [6, { sy: 0.8 }],
        ],
      }),
      em("🐰", 60, 55, 9, { k: [[1, {}], [3.4, { x: 30 }], [4.4, {}], [6, { x: 72 }]] }),
      label(side ? "Shadow is on the side AWAY from the light" : "Closer to the light → BIGGER shadow", 50, 12, 2.2, 4.3),
      label("Further away → smaller shadow", 50, 12, 4.6),
    ],
    captions: side
      ? [
          [0, "The torch shines from the left…"],
          [1.5, "…so the shadow appears on the right, away from the light."],
          [4.5, "Move away, and the shadow shrinks."],
        ]
      : [
          [0, "Shine a torch at the wall…"],
          [1.2, "Move the bunny closer to the torch — the shadow grows!"],
          [4.5, "Move it away — the shadow shrinks."],
        ],
  };
}

function drum(): Demo {
  const waves = (t: number, loud: boolean): Actor[] =>
    [0, 0.35, 0.7].map((d) => ring(30, 52, 10, "#ffc93c", { stroke: loud ? 6 : 2, o: 0, s: 0.6, k: [[t + d, { o: loud ? 1 : 0.7, s: 0.6 }], [t + d + 1.4, { o: 0, s: loud ? 6 : 2.2 }]] }));
  return {
    bg: "night",
    dur: 7,
    actors: [
      em("🥁", 30, 62, 16),
      em("✋", 30, 38, 9, { k: [[0.8, {}], [1, { y: 46 }], [1.2, { y: 38 }], [3.4, {}], [3.5, { y: 24 }], [3.7, { y: 50 }], [3.9, { y: 38 }]] }),
      ...waves(1.1, false),
      ...waves(3.8, true),
      label("Gentle tap → small wobbles → QUIET 🤫", 64, 20, 1.3, 3.2),
      label("BIG bang → big wobbles → LOUD 📢", 64, 20, 4),
    ],
    captions: [
      [0, "Tap the drum gently…"],
      [1.2, "Small vibrations make a quiet sound."],
      [3.6, "Bang it hard!"],
      [4, "Big vibrations make a LOUD sound."],
    ],
  };
}

function rollSlide(): Demo {
  return {
    bg: "sky",
    dur: 7,
    actors: [
      path("M6 18 L94 52", "#7c5a3a", { stroke: 2.4 }),
      em("⚽", 10, 19, 7, { k: [[0.6, { r: 0 }], [2.6, { x: 90, y: 62, r: 900 }]], ease: "ease-in" }),
      em("📦", 10, 19, 8, { r: 21, o: 0, k: [...fadeIn(3), [3.4, {}], [5.4, { x: 40, y: 36 }]], ease: "ease-out" }),
      label("ROUND → it ROLLS 🔄", 66, 20, 2, 4.3),
      label("FLAT → it SLIDES (and stops)", 66, 20, 4.6),
    ],
    captions: [
      [0, "Let a ball go on the slope…"],
      [1.6, "Round things roll!"],
      [3.2, "Now a box…"],
      [4.6, "Flat things slide — and soon stop."],
    ],
  };
}

function lightBounce(mirror = false): Demo {
  if (mirror) {
    const photon = (t: number): Actor =>
      em("✨", 18, 24, 5, { o: 0, k: [[t, { o: 1, x: 18, y: 24 }], [t + 1.2, { x: 50, y: 77 }], [t + 2.4, { x: 82, y: 24 }], [t + 2.7, { o: 0 }]], ease: "linear" });
    return {
      bg: "night",
      dur: 7,
      actors: [
        box(50, 80, 48, 3, "#e5e7eb", { round: 4 }),
        box(50, 50, 0.6, 56, "#ffffff70"),
        path("M14 15 L37.5 57.75", "#ffc93c", { stroke: 0.8, o: 0, k: fadeIn(1.2) }),
        path("M62.5 57.75 L86 15", "#ffc93c", { stroke: 0.8, o: 0, k: fadeIn(2.4) }),
        em("🔦", 12, 20, 9, { r: 125 }),
        photon(0.4),
        photon(1.6),
        photon(2.8),
        label("40°", 42, 58, 1.6),
        label("40°", 58, 58, 2.8),
        label("Angle IN = angle OUT", 50, 12, 3.4),
      ],
      captions: [
        [0, "Shine light at a mirror…"],
        [1.6, "It hits at 40° from the normal line…"],
        [2.8, "…and bounces off at 40° too!"],
      ],
    };
  }
  const photon = (t: number): Actor =>
    em("✨", 20, 28, 5, { o: 0, k: [[t, { o: 1, x: 20, y: 28 }], [t + 1.2, { x: 58, y: 24 }], [t + 2.2, { x: 80, y: 66 }], [t + 2.5, { o: 0 }]], ease: "linear" });
  return {
    bg: "space",
    dur: 7,
    actors: [
      em("☀️", 12, 28, 16, { loop: "pulse" }),
      em("🌙", 62, 22, 12),
      em("🧒", 84, 72, 12),
      photon(0.5),
      photon(1.5),
      photon(2.5),
      label("The Sun MAKES light ✨", 26, 52, 1),
      label("The Moon just BOUNCES it 🪞", 62, 40, 2.4),
    ],
    captions: [
      [0, "The Sun glows all by itself…"],
      [1.5, "Its light hits the Moon…"],
      [2.5, "…and bounces to your eyes. The Moon makes no light of its own!"],
    ],
  };
}

function seasons(): Demo {
  const autumn = "sepia(1) saturate(3) hue-rotate(-25deg)";
  return {
    bg: "sky",
    dur: 8,
    actors: [
      em("☀️", 82, 16, 13, { o: 0, k: during(2, 4), loop: "pulse" }),
      em("🌸", 50, 48, 28, { o: 0, k: during(0, 2) }),
      em("🌳", 50, 48, 30, { o: 0, k: during(2, 4) }),
      em("🌳", 50, 48, 30, { o: 0, f: autumn, k: during(4, 6) }),
      em("🍂", 42, 38, 5, { o: 0, k: [[4.2, { o: 0 }], [4.4, { o: 1 }], [5.6, { y: 66, x: 36, r: 160, o: 0 }]] }),
      em("🍂", 58, 36, 5, { o: 0, k: [[4.6, { o: 0 }], [4.8, { o: 1 }], [5.9, { y: 66, x: 64, r: -160, o: 0 }]] }),
      em("🌲", 50, 48, 30, { o: 0, k: fadeIn(6) }),
      ...[30, 50, 70].map((x, i) => em("❄️", x, 8, 4, { o: 0, k: fadeIn(6.1 + i * 0.1), loop: "fall", loopDur: 1.6, loopDelay: i * 0.4 })),
      label("SPRING 🌸 new flowers", 50, 8, 0.2, 1.9),
      label("SUMMER ☀️ hot, long days", 40, 8, 2.1, 3.9),
      label("AUTUMN 🍂 leaves fall", 50, 8, 4.1, 5.9),
      label("WINTER ❄️ cold, short days", 50, 18, 6.1),
    ],
    captions: [
      [0, "Spring: blossom and new flowers."],
      [2, "Summer: hot, sunny, long days."],
      [4, "Autumn: the leaves turn and fall."],
      [6, "Winter: cold and frosty."],
    ],
  };
}

function kickPower(): Demo {
  return {
    bg: "sky",
    dur: 7,
    actors: [
      box(50, 44, 98, 3, "#6cbf5b", { round: 4 }),
      em("👟", 8, 37, 8, { k: [[0.6, {}], [0.8, { x: 12 }], [1, { x: 8 }]] }),
      em("⚽", 16, 37, 7, { k: [[0.8, { r: 0 }], [2, { x: 36, r: 300 }]], ease: "ease-out" }),
      em("👟", 8, 62, 8, { k: [[2.6, {}], [2.8, { x: 4 }], [3, { x: 15 }], [3.2, { x: 8 }]] }),
      em("⚽", 16, 62, 7, { k: [[3, { r: 0 }], [4.6, { x: 90, r: 1080 }]], ease: "ease-out" }),
      label("Gentle tap → short roll 🪶", 44, 22, 1.4),
      label("BIG kick → far and fast 💥", 60, 52, 3.8),
    ],
    captions: [
      [0, "A gentle tap…"],
      [1.4, "…the ball only rolls a little way."],
      [2.7, "A BIG kick…"],
      [3.8, "…a bigger push makes it go faster and further!"],
    ],
  };
}

function prism(): Demo {
  const colours = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#4f46e5", "#8b5cf6"];
  return {
    bg: "night",
    dur: 7,
    actors: [
      box(23, 47, 32, 1.8, "#ffffff", { o: 0, k: fadeIn(0.4) }),
      path("M44 48 L54 17 L64 48 Z", "#ffffffcc", { fill: "#ffffff22", stroke: 0.8 }),
      ...colours.map((c, i) => box(80, 44 + i * 3.4, 34, 2.6, c, { r: -9 + i * 3, o: 0, k: fadeIn(1.2 + i * 0.25) })),
      ...["R", "O", "Y", "G", "B", "I", "V"].map((l, i) => big(l, 22 + i * 9.5, 82, 2.8 + i * 0.25, { size: 6, tc: colours[i] })),
      label("Richard Of York Gave Battle In Vain", 50, 12, 4.8),
    ],
    captions: [
      [0, "White light shines into a glass prism…"],
      [1.3, "…and splits into a rainbow of colours!"],
      [2.8, "Red, Orange, Yellow, Green, Blue, Indigo, Violet."],
      [4.8, "Richard Of York Gave Battle In Vain!"],
    ],
  };
}

function planets(): Demo {
  const list = [
    ["Mercury", "My", "#9ca3af", 2.6, 18],
    ["Venus", "Very", "#fbbf24", 3.6, 27],
    ["Earth", "Easy", "#3a8dff", 3.8, 36],
    ["Mars", "Method", "#ef4444", 3, 45],
    ["Jupiter", "Just", "#d97706", 8.5, 57],
    ["Saturn", "Speeds", "#facc15", 7, 70],
    ["Uranus", "Up", "#67e8f9", 5, 82],
    ["Neptune", "Naming", "#2563eb", 5, 93],
  ] as const;
  return {
    bg: "space",
    dur: 8,
    actors: [
      em("☀️", 4, 50, 22, { loop: "pulse" }),
      ...list.flatMap(([name, word, c, w, x], i): Actor[] => [
        atom("", x, 50, w, c, { o: 0, s: 0, k: popIn(0.5 + i * 0.55), loop: "float", loopDur: 3 + i * 0.3 }),
        big(word, x, 32, 0.6 + i * 0.55, { size: 3.6, tc: "#ffc93c" }),
        big(name, x, 66, 0.7 + i * 0.55, { size: 2.4, tc: "#ffffffcc" }),
      ]),
      ring(70, 50, 11, "#fde68a", { sy: 0.3, r: -12, o: 0, k: fadeIn(3.3) }),
    ],
    captions: [
      [0, "Travelling out from the Sun…"],
      [1, "My Very Easy Method…"],
      [3.2, "…Just Speeds Up Naming!"],
      [5.4, "Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune."],
    ],
  };
}

function storm(): Demo {
  return {
    bg: "night",
    dur: 8,
    actors: [
      em("☁️", 32, 12, 18),
      em("⚡", 32, 28, 14, { o: 0, k: [[0.5, { o: 0 }], [0.6, { o: 1 }], [1.3, { o: 0 }]] }),
      box(50, 50, 100, 100, "#ffffff", { o: 0, z: 5, k: [[0.5, { o: 0 }], [0.6, { o: 0.8 }], [0.95, { o: 0 }]] }),
      em("🏠", 82, 74, 14),
      em("🧒", 68, 76, 9),
      ...Array.from({ length: 9 }, (_, i) => {
        const t = 1 + i * 0.42;
        return big(String(i + 1), 58, 42, t, { size: 13, tc: "#ffc93c", k: [[t, { o: 0, s: 0 }], [t + 0.15, { o: 1, s: 1 }], [t + 0.38, { o: 0 }]] });
      }),
      big("💥 BOOM!", 58, 42, 4.9, { size: 11, tc: "#ffffff" }),
      label("9 seconds ÷ 3 = about 3 km away", 50, 66, 5.9),
    ],
    captions: [
      [0, "FLASH! Start counting…"],
      [1, "1, 2, 3 … all the way to 9."],
      [4.9, "BOOM!"],
      [5.9, "Light arrives instantly; sound takes about 3 seconds per km. 9 ÷ 3 = 3 km."],
    ],
  };
}

function earthSpin(): Demo {
  const moon = (t: number, x: number, y: number): Kf => [t, { x, y, o: 1 }];
  return {
    bg: "space",
    dur: 8,
    actors: [
      em("☀️", 8, 50, 20, { loop: "pulse" }),
      em("🌍", 55, 50, 24, { loop: "spin", loopDur: 4 }),
      box(62, 50, 11, 30, "#0b1028b8", { round: 999 }),
      label("DAY ☀️", 40, 18, 0.8),
      label("NIGHT 🌙", 74, 18, 1.4),
      em("🌙", 55, 16, 6, { o: 0, k: [[2.6, { o: 0 }], moon(3, 55, 16), moon(4, 79, 50), moon(5, 55, 84), moon(6, 31, 50), moon(7, 55, 16)], ease: "linear" }),
      label("The Moon goes round us in about a month", 50, 92, 3.2),
    ],
    captions: [
      [0, "Earth spins round once every day."],
      [1.3, "The side facing the Sun has day; the other side has night."],
      [3, "The Moon circles Earth about once a month."],
    ],
  };
}

function friction(): Demo {
  return {
    bg: "sky",
    dur: 7,
    actors: [
      box(50, 44, 98, 6, "#b45309", { round: 4 }),
      box(50, 72, 98, 6, "#bae6fd", { round: 4 }),
      flipCar("🚗", 8, 37, 9, [[0.8, {}], [2.4, { x: 34 }]], { ease: "ease-out" }),
      flipCar("🚗", 8, 65, 9, [[0.8, {}], [4.4, { x: 90 }]], { ease: "ease-out" }),
      label("Rough carpet → lots of friction → stops soon", 50, 22, 2.4),
      label("Smooth ice → little friction → slides far ⛸️", 50, 54, 4.4),
    ],
    captions: [
      [0, "Give two toy cars the same push…"],
      [2.4, "On rough carpet, friction stops it quickly."],
      [4.2, "On smooth ice, it slides much further!"],
    ],
  };
}

type CircuitVariant = "loop" | "conductor" | "series" | "brighter" | "hot" | "charge" | "resistor";

function circuit(v: CircuitVariant): Demo {
  const gap = v === "loop" || v === "conductor";
  const actors: Actor[] = [path(gap ? "M44 18 H18 V48 H82 V18 H56" : "M18 18 H82 V48 H18 Z", "#1f1640", { stroke: 1.4 }), em("🔋", 50, 64, 10)];
  const bulbOff = "grayscale(1) brightness(0.8)";
  const twoBulbs = v === "series";
  const bulbs = twoBulbs ? [36, 54] : [44];
  let captions: Demo["captions"] = [];
  const light = (t: number, t2?: number, level = 0.6): Actor[] =>
    bulbs.flatMap((y): Actor[] => [
      box(82, y - 2, 16, 22, "#ffc93c", { round: 999, o: 0, k: t2 ? [[t, { o: 0 }], [t + 0.3, { o: level }], [t2, { o: level }], [t2 + 0.3, { o: 0 }]] : [[t, { o: 0 }], [t + 0.3, { o: level }]] }),
      em("💡", 82, y, twoBulbs ? 9 : 11, { f: bulbOff, k: t2 ? [[t, { f: bulbOff }], [t + 0.3, { f: "none" }], [t2, { f: "none" }], [t2 + 0.3, { f: bulbOff }]] : [[t, { f: bulbOff }], [t + 0.3, { f: "none" }]], z: 2 }),
    ]);
  if (v === "loop") {
    actors.push(box(50, 24, 13, 1.8, "#1f1640", { r: -35, k: [[1.2, { r: -35 }], [1.6, { r: 0 }]] }), ...light(1.6), ...electrons(1.7, 7, 0.9));
    captions = [
      [0, "The switch is open — there's a gap in the loop."],
      [1.6, "Close it: a complete loop! The bulb lights."],
      [3.5, "Electricity flows round and round."],
    ];
  } else if (v === "conductor") {
    actors.push(
      em("🥄", 50, 6, 8, { r: 90, k: [[0.5, {}], [1.2, { y: 24 }], [3, {}], [3.5, { y: 6, o: 0 }]] }),
      em("📏", 50, 6, 8, { o: 0, k: [[3.7, { o: 1 }], [4.3, { y: 24 }]] }),
      ...light(1.3, 3.1),
      ...electrons(1.3, 3.1, 0.6),
      label("Metal spoon: lights up 💡", 50, 88, 1.5, 3.2),
      label("Plastic ruler: stays off ⚫", 50, 88, 4.5),
    );
    captions = [
      [0, "Put a metal spoon across the gap…"],
      [1.4, "Metal conducts — the bulb lights!"],
      [3.7, "Now a plastic ruler…"],
      [4.5, "Plastic is an insulator — no light."],
    ];
  } else if (v === "series") {
    actors.push(
      ...light(1, 3.6, 0.3),
      ...electrons(1, 3.6, 1.1),
      em("✋", 92, 54, 8, { o: 0, k: [...fadeIn(3.2), [3.6, { x: 98 }], ...fadeOut(4.2)] }),
      label("Two bulbs in one loop share the push → dim", 50, 88, 1.3, 3.5),
      label("Remove one → the loop breaks → ALL go off", 50, 88, 3.9),
    );
    captions = [
      [0, "Two bulbs in SERIES — one single loop."],
      [1.3, "They share the battery's push, so they're dimmer."],
      [3.7, "Take one out — the loop is broken and they both go off!"],
    ];
  } else {
    actors.push(...light(0.8, undefined, 0.35), ...electrons(0.9, 3.4, 1.1));
    if (v === "brighter" || v === "charge") {
      actors.push(
        em("🔋", 62, 64, 10, { o: 0, k: fadeIn(3.2) }),
        box(82, 42, 24, 32, "#ffc93c", { round: 999, o: 0, k: [[3.5, { o: 0 }], [3.9, { o: 0.75 }]] }),
        ...electrons(3.6, 7.5, 0.5, 6),
        label(v === "charge" ? "More current = more charge (coulombs) every second" : "More volts (push) → more current → BRIGHTER", 50, 88, 3.8),
      );
      captions =
        v === "charge"
          ? [
              [0, "Charge flows round the loop like water in a pipe."],
              [3.3, "More current means more charge passes every second."],
              [5, "Q = I × t: charge = current × time."],
            ]
          : [
              [0, "One battery pushes a small current."],
              [3.3, "Add a second battery — more voltage, more push…"],
              [4.6, "…more current, and the bulb gets brighter! V = I × R."],
            ];
    } else if (v === "hot") {
      actors.push(
        path("M18 18 H82 V48 H18 Z", "#ff4f81", { stroke: 1.6, o: 0, k: [[2.6, { o: 0 }], [3.6, { o: 0.9 }]] }),
        em("🔥", 30, 18, 6, { o: 0, k: fadeIn(3.6), loop: "flicker" }),
        ...electrons(3.4, 7.5, 0.45, 6),
        label("Double the current → 4× the heating (P = I²R)", 50, 88, 3.8),
      );
      captions = [
        [0, "Current flows through the wire…"],
        [3, "Turn the current up — the wire gets HOT."],
        [4.4, "Twinkle twinkle little star, power equals I squared R!"],
      ];
    } else {
      actors.push(
        path("M18 30 l2 -3 l3 6 l3 -6 l3 6 l2 -3", "#1f1640", { stroke: 1.2, o: 0, k: fadeIn(3) }),
        box(82, 42, 16, 22, "#1f1640", { round: 999, o: 0, k: [[3.2, { o: 0 }], [3.5, { o: 0.4 }]] }),
        label("Add resistance → less current → DIMMER", 50, 88, 3.6),
      );
      captions = [
        [0, "A bulb in a simple circuit…"],
        [3, "Add a resistor — it fights the flow."],
        [3.6, "Less current gets through, so the bulb is dimmer."],
      ];
    }
  }
  return { bg: "lab", dur: 7.5, actors, captions };
}

function car(v: "dst" | "kmh" | "suvat"): Demo {
  const road: Actor[] = [box(50, 80, 100, 12, "#4b5563"), box(50, 80, 100, 0.8, "#ffffffaa")];
  if (v === "dst")
    return {
      bg: "sky",
      dur: 8,
      actors: [
        ...road,
        flipCar("🚗", 8, 70, 10, [[0.5, {}], [3, { x: 50 }], [5.5, { x: 92 }]]),
        label("⏱ 1 hour · 60 km", 50, 46, 3, 5.4),
        label("⏱ 2 hours · 120 km", 50, 46, 5.6),
        label("Speed = 120 km ÷ 2 h = 60 km/h", 50, 20, 6.2),
      ],
      captions: [
        [0, "A car drives at a steady speed…"],
        [3, "After 1 hour it's gone 60 km."],
        [5.5, "After 2 hours, 120 km."],
        [6.2, "Distance ÷ time = speed: 60 km/h."],
      ],
    };
  if (v === "kmh")
    return {
      bg: "sky",
      dur: 7,
      actors: [
        ...road,
        flipCar("🏎️", 6, 70, 10, [[0.5, {}], [6.5, { x: 94 }]]),
        label("🏎️ 90 km/h", 22, 22, 0.6),
        label("÷ 3.6", 50, 22, 1.8),
        label("= 25 m/s", 78, 22, 3),
        ...[25, 50, 75].map((x, i) => label(`${(i + 1) * 25} m`, x, 52, 1.5 + i * 1.6)),
      ],
      captions: [
        [0, "A car at 90 kilometres per hour…"],
        [1.8, "Divide by 3.6…"],
        [3, "…it travels 25 metres every second!"],
      ],
    };
  return {
    bg: "sky",
    dur: 8,
    actors: [
      ...road,
      flipCar("🚗", 8, 70, 10, [[0.8, {}], [6, { x: 92 }]], { ease: "ease-in" }),
      label("u = 0 (from rest)", 22, 22, 0.6),
      label("a = 2 m/s²", 50, 22, 1.8),
      label("s = 100 m", 78, 22, 3),
      label("No t → v² = u² + 2as → v = 20 m/s", 50, 46, 4.6),
    ],
    captions: [
      [0, "The car starts from rest…"],
      [1.8, "…speeds up at 2 metres per second squared…"],
      [3, "…over 100 metres."],
      [4.6, "We don't know t, so use the equation without it: v² = u² + 2as."],
    ],
  };
}

function braking(): Demo {
  return {
    bg: "sky",
    dur: 7,
    actors: [
      box(50, 44, 100, 10, "#4b5563"),
      box(50, 74, 100, 10, "#4b5563"),
      flipCar("🚗", 8, 38, 9, [[0.6, {}], [1.4, { x: 30 }], [2.4, { x: 40 }]], { ease: "ease-out" }),
      flipCar("🏎️", 8, 68, 9, [[0.6, {}], [1.1, { x: 30 }], [3.6, { x: 70 }]], { ease: "ease-out" }),
      box(35, 47, 10, 1.5, "#111827", { o: 0, k: fadeIn(1.6) }),
      box(50, 77, 40, 1.5, "#111827", { o: 0, k: fadeIn(1.4) }),
      label("30 km/h → stops in 10 m", 50, 22, 2.4),
      label("60 km/h (2×) → stops in 40 m (4×!)", 50, 56, 3.7),
    ],
    captions: [
      [0, "Two cars slam on the brakes at the same spot…"],
      [2.4, "The slower car stops quickly."],
      [3.6, "Twice the speed means FOUR times the braking distance — speed is squared!"],
    ],
  };
}

function carts(): Demo {
  return {
    bg: "sky",
    dur: 7,
    actors: [
      box(50, 74, 100, 3, "#7c5a3a"),
      em("🚃", 10, 66, 11, { k: [[0.5, {}], [2, { x: 44 }], [5, { x: 66 }]], ease: "linear" }),
      em("🚃", 56, 66, 8, { k: [[2, {}], [5, { x: 78 }]], ease: "linear" }),
      label("Before: 2 kg × 3 m/s = 6", 50, 24, 0.8, 2.6),
      label("After: 3 kg × 2 m/s = 6 ✔", 50, 24, 2.9),
    ],
    captions: [
      [0, "A 2 kg trolley rolls at 3 m/s into a 1 kg trolley…"],
      [2.1, "They stick together…"],
      [3, "…and move on more slowly — momentum before equals momentum after!"],
    ],
  };
}

function drop(): Demo {
  const fall: Kf[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i * 0.25;
    fall.push([0.8 + t, { y: 8 + 1.6 * 5 * t * t }]);
  }
  return {
    bg: "sky",
    dur: 7,
    actors: [
      box(10, 55, 20, 90, "#7c8a6a"),
      em("🪨", 26, 8, 7, { k: fall, ease: "linear" }),
      label("1 s · 10 m/s · fallen 5 m", 62, 16, 1.8),
      label("2 s · 20 m/s · fallen 20 m", 62, 40, 2.8),
      label("3 s · 30 m/s · fallen 45 m", 62, 78, 3.8),
    ],
    captions: [
      [0, "Drop a rock off a cliff…"],
      [1.8, "Gravity adds 10 metres per second of speed every second."],
      [3.8, "Distance = 5 × t²: after 3 seconds, 45 metres!"],
    ],
  };
}

function liftDrop(): Demo {
  return {
    bg: "lab",
    dur: 7,
    actors: [
      box(70, 28, 30, 3, "#7c5a3a"),
      em("📦", 50, 62, 10, { k: [[0.6, {}], [2.2, { x: 70, y: 21 }], [3.8, {}], [4.2, { x: 50, y: 21 }], [5, { y: 62 }]] }),
      em("💪", 30, 50, 9, { o: 0, k: during(0.6, 2.4) }),
      label("Lift it: m × g × h = 2 × 10 × 5 = 100 J stored", 50, 10, 2.3, 4),
      label("Let go: 100 J becomes speed (kinetic)", 50, 10, 4.3),
      em("💥", 50, 64, 10, { o: 0, k: [[5, { o: 0 }], [5.1, { o: 1 }], [5.8, { o: 0 }]] }),
    ],
    captions: [
      [0, "Lift a 2 kg box up 5 metres…"],
      [2.3, "Mighty Giants Hop: m g h = 100 joules stored."],
      [4.3, "Let it fall — the stored energy turns into movement."],
    ],
  };
}

function scaleWeigh(moon = false): Demo {
  const display = (text: string, t: number, until?: number) => label(text, 50, 74, t, until, { size: 5 });
  if (!moon)
    return {
      bg: "lab",
      dur: 6,
      actors: [box(50, 76, 34, 8, "#e5e7eb", { round: 10 }), em("🎒", 50, 14, 14, { k: [[0.6, {}], [1.4, { y: 60 }]], ease: "ease-in" }), display("450 N", 1.7), label("45 kg × 10 N/kg = 450 N", 50, 26, 2.6)],
      captions: [
        [0, "Put a 45 kg bag on a force scale…"],
        [1.7, "It reads 450 newtons."],
        [2.6, "Weight in newtons ≈ mass in kg × 10."],
      ],
    };
  return {
    bg: "sky",
    dur: 7,
    actors: [
      box(50, 50, 100, 100, "#0b1028", { o: 0, k: fadeIn(3.2), z: 0 }),
      em("🌙", 84, 16, 12, { o: 0, k: fadeIn(3.4), z: 1 }),
      box(50, 76, 34, 8, "#e5e7eb", { round: 10, z: 1 }),
      em("🧑‍🚀", 50, 56, 16, { z: 2, k: [[3.6, {}], [4.2, { y: 48 }], [4.8, { y: 56 }]] }),
      display("600 N", 0.6, 3.2),
      display("100 N", 3.8, undefined),
      label("On Earth: 60 kg → 600 N", 50, 16, 0.8, 3.1),
      label("On the Moon: still 60 kg, but only 100 N!", 50, 16, 4),
    ],
    captions: [
      [0, "On Earth, a 60 kg astronaut weighs 600 newtons."],
      [3.3, "On the Moon, gravity is about one sixth as strong…"],
      [4.2, "…so they weigh about 100 newtons — but their mass is still 60 kg!"],
    ],
  };
}

function seesaw(): Demo {
  return {
    bg: "sky",
    dur: 7,
    actors: [
      path("M46 57 L54 57 L50 47 Z", "transparent", { fill: "#b24a07" }),
      box(50, 61, 84, 2.4, "#ff8a3d", { r: -10, k: [[3, { r: -10 }], [3.6, { r: 0 }]], round: 4 }),
      em("🐶", 40, 55, 9, { k: [[3, {}], [3.6, { y: 52 }]] }),
      em("🐱", 58, 50, 7, { k: [[0.8, {}], [2.8, { x: 82, y: 44 }], [3.6, { y: 53 }]] }),
      label("Heavy dog near the middle…", 30, 22, 0.4, 3),
      label("…light cat far out → BALANCED ⚖️", 50, 22, 3.6),
    ],
    captions: [
      [0, "The heavy dog tips the seesaw down."],
      [1, "The light cat walks further out…"],
      [3.6, "Balanced! Weight × distance is the same on both sides."],
    ],
  };
}

function soundJar(): Demo {
  const waves = [0, 0.5, 1, 1.5, 2].map((d) => ring(50, 48, 16, "#ffc93c", { stroke: 3, o: 0, s: 0.8, k: [[0.4 + d, { o: 0.9, s: 0.8 }], [1.4 + d, { o: 0, s: 3.2 }]] }));
  const air = [
    [40, 34],
    [60, 34],
    [36, 52],
    [64, 52],
    [44, 64],
    [56, 64],
  ].map(([x, y]) => box(x, y, 1.8, 2.4, "#ffffffaa", { round: 999, loop: "jiggle", loopDur: 0.4, k: fadeOut(3.4, 1) }));
  return {
    bg: "night",
    dur: 7,
    actors: [ring(50, 48, 34, "#bfe3ff", { stroke: 3 }), ...air, ...waves, em("🔔", 50, 48, 12, { loop: "jiggle", loopDur: 0.15 }), label("Pumping out the air… 🔇", 50, 90, 3.2), label("No air → no sound!", 50, 10, 4.8)],
    captions: [
      [0, "A ringing bell in a jar — we can hear it."],
      [3.2, "Now pump all the air out…"],
      [4.8, "The bell still shakes, but with no air there's no sound! Sound needs stuff to travel through."],
    ],
  };
}

function strings(): Demo {
  return {
    bg: "night",
    dur: 6,
    actors: [
      box(40, 36, 26, 1, "#ffc93c", { loop: "jiggle", loopDur: 0.06 }),
      em("📌", 27, 36, 4),
      em("📌", 53, 36, 4),
      box(50, 70, 76, 2, "#ff8a3d", { loop: "jiggle", loopDur: 0.35 }),
      em("📌", 12, 70, 4),
      em("📌", 88, 70, 4),
      label("Short & tight → fast wobble → HIGH note 🎵", 50, 18, 0.6),
      label("Long & loose → slow wobble → LOW note 🎶", 50, 52, 2.2),
    ],
    captions: [
      [0, "A short, tight string wobbles really fast — a high note."],
      [2.2, "A long, loose string wobbles slowly — a low note."],
    ],
  };
}

function sinePath(lambda: number, amp: number, cy: number): string {
  let d = `M-60 ${cy}`;
  for (let x = -60; x <= 160; x += 2) d += ` L${x} ${(cy - amp * Math.sin((2 * Math.PI * x) / lambda)).toFixed(2)}`;
  return d;
}

function wave(): Demo {
  return {
    bg: "night",
    dur: 7,
    actors: [
      path(sinePath(25, 10, 30), "#ffc93c", { stroke: 1.2, k: [[0, { x: 50 }], [7, { x: 50 - 25 * 4 * 0.5 }]], ease: "linear" }),
      box(37.5, 64, 25, 1.2, "#ff4f81"),
      label("λ = 4 m", 37.5, 72, 0.8),
      label("f = 50 waves every second", 50, 10, 2),
      label("v = f × λ = 50 × 4 = 200 m/s", 50, 88, 3.4),
    ],
    captions: [
      [0, "A wave travels along…"],
      [0.8, "Each wave is 4 metres long — that's its wavelength."],
      [2, "50 waves pass every second — the frequency."],
      [3.4, "So 50 × 4 = 200 metres of wave pass each second: v = f λ."],
    ],
  };
}

function spectrum(): Demo {
  const names = ["Radio", "Microwave", "Infrared", "Visible", "Ultraviolet", "X-ray", "Gamma"];
  const words = ["Raging", "Martians", "Invaded", "Venus", "Using", "X-ray", "Guns"];
  return {
    bg: "night",
    dur: 8.5,
    actors: names.flatMap((n, i): Actor[] => {
      const t = 0.3 + i * 1.1;
      return [
        path(sinePath(60 / (1 + i * 0.9), 9, 32), i === 3 ? "#22c55e" : "#ffc93c", { stroke: 0.9, o: 0, k: during(t, t + 1.1) }),
        label(`${words[i]} → ${n}`, 50, 12, t, i === 6 ? undefined : t + 1.1),
      ];
    }),
    captions: [
      [0, "Electromagnetic waves, from longest to shortest…"],
      [1.4, "Raging Martians Invaded Venus…"],
      [4.6, "…Using X-ray Guns!"],
      [7, "Shorter waves carry more energy."],
    ],
  };
}

function pressure(): Demo {
  return {
    bg: "lab",
    dur: 6.5,
    actors: [
      box(50, 76, 84, 14, "#d6a46a", { round: 8 }),
      em("👍", 28, 36, 13, { r: 180, k: [[0.6, {}], [1.4, { y: 60 }], [2.2, { y: 36 }]] }),
      em("📌", 72, 36, 11, { r: 180, k: [[2.8, {}], [3.6, { y: 66 }]] }),
      label("Big area → LOW pressure", 28, 16, 1.4, undefined, { size: 2.6 }),
      label("Tiny point → HIGH pressure!", 72, 16, 3.6, undefined, { size: 2.6 }),
    ],
    captions: [
      [0, "Push your thumb into a board…"],
      [1.4, "The push is spread over a big area — nothing happens."],
      [2.8, "Same push on a pin…"],
      [3.6, "All the force on a tiny point: it goes straight in! P = F ÷ A."],
    ],
  };
}

function bowArrow(): Demo {
  return {
    bg: "sky",
    dur: 6.5,
    actors: [
      em("🏹", 12, 52, 16),
      em("➡️", 24, 52, 7, { k: [[1.6, {}], [3, { x: 76 }]], ease: "ease-in" }),
      em("🎯", 86, 52, 16, { k: [[3, { r: 0 }], [3.1, { r: -8 }], [3.2, { r: 8 }], [3.3, { r: 0 }]] }),
      label("ELASTIC store (stretched bow)", 26, 22, 0.4, 1.8),
      label("→ KINETIC store (moving arrow)", 50, 22, 1.9, 3.1),
      label("→ THERMAL + sound when it hits", 62, 22, 3.2),
    ],
    captions: [
      [0, "A stretched bow stores ELASTIC energy."],
      [1.8, "Let go: it moves into the arrow's KINETIC store."],
      [3.2, "Thud! It ends up as heat and sound. Kind Giraffes Eat Tasty Carrots…"],
    ],
  };
}

function bulbEfficiency(): Demo {
  const stream = (e: string, toX: number, toY: number, t: number): Actor => em(e, 50, 44, 5, { o: 0, k: [[t, { o: 1 }], [t + 1.4, { x: toX, y: toY, o: 0 }]] });
  return {
    bg: "night",
    dur: 7,
    actors: [
      em("💡", 50, 44, 18),
      label("100 J electrical in ⚡", 18, 44, 0.4),
      ...[1, 1.8, 2.6].map((t) => stream("✨", 82, 18, t)),
      ...[1.2, 1.6, 2, 2.4, 2.8, 3.2, 3.6, 4].map((t, i) => stream("🔥", 70 + (i % 3) * 8, 80, t)),
      label("20 J useful light ✨", 80, 10, 1.6),
      label("80 J wasted heat 🔥", 78, 90, 2.4),
      big("20% efficient", 30, 74, 4.4, { size: 6, tc: "#ffc93c" }),
    ],
    captions: [
      [0, "100 joules of electrical energy go into an old bulb…"],
      [1.6, "Only 20 joules come out as light."],
      [2.4, "80 joules are wasted as heat."],
      [4.4, "Useful ÷ total × 100 = 20% efficient."],
    ],
  };
}

function heatTransfer(): Demo {
  return {
    bg: "kitchen",
    dur: 8.5,
    actors: [
      em("🥣", 16, 62, 15),
      em("🥄", 22, 44, 12, { r: 30 }),
      ...[0, 1, 2, 3].map((i) => box(19 + i * 2.2, 50 - i * 4, 2.4, 3.2, "#ef4444", { round: 999, o: 0, k: fadeIn(0.8 + i * 0.4) })),
      label("CONDUCTION", 17, 12, 0.4, undefined, { size: 2.8 }),
      big("touching", 17, 20, 0.6, { size: 2.6 }),
      em("♨️", 50, 64, 13),
      em("🔄", 50, 40, 13, { o: 0, k: fadeIn(3.1), loop: "spin", loopDur: 2.5 }),
      label("CONVECTION", 50, 12, 3, undefined, { size: 2.8 }),
      big("hot air rises", 50, 20, 3.2, { size: 2.6 }),
      em("☀️", 80, 36, 13, { loop: "pulse" }),
      ...[0, 0.5, 1].map((d) => em("✨", 80, 42, 4, { o: 0, k: [[5.6 + d, { o: 1, y: 42 }], [6.4 + d, { y: 58, o: 0 }]] })),
      em("😊", 82, 64, 11),
      label("RADIATION", 82, 12, 5.4, undefined, { size: 2.8 }),
      big("rays through space", 82, 20, 5.6, { size: 2.6 }),
    ],
    captions: [
      [0, "Conduction: heat creeps along the spoon by touching."],
      [3, "Convection: hot air rises and swirls round."],
      [5.4, "Radiation: the Sun's rays warm you, even across empty space!"],
    ],
  };
}

function kettle(): Demo {
  return {
    bg: "kitchen",
    dur: 7,
    actors: [
      em("🔥", 42, 74, 10, { loop: "flicker" }),
      em("🫖", 42, 54, 18),
      box(80, 46, 5, 46, "#ffffff", { round: 999 }),
      box(80, 64, 3, 8, "#ef4444", { round: 999, k: [[0.6, {}], [4, { sy: 4.6, y: 48 }]] }),
      label("20 °C", 66, 64, 0.4, 1.8),
      label("60 °C", 66, 50, 2, 3.8),
      label("100 °C", 66, 36, 4),
      em("♨️", 30, 30, 10, { o: 0, k: fadeIn(4.2), loop: "rise", loopDur: 2 }),
      label("ΔE = m × c × Δθ", 42, 12, 4.6),
    ],
    captions: [
      [0, "Heat 2 kg of water on the stove…"],
      [2, "It takes a lot of energy to warm it up…"],
      [4.4, "Energy = mass × specific heat capacity × temperature rise."],
    ],
  };
}

function halfLife(): Demo {
  const order = [3, 12, 6, 9, 0, 15, 5, 10, 1, 14, 7, 8, 2, 13, 4, 11];
  const decayAt = (i: number) => {
    const pos = order.indexOf(i);
    return pos < 8 ? 1.6 : pos < 12 ? 3.3 : pos < 14 ? 5 : 99;
  };
  return {
    bg: "night",
    dur: 7,
    actors: [
      ...Array.from({ length: 16 }, (_, i) => {
        const t = decayAt(i);
        return atom("", 30 + (i % 4) * 9, 30 + Math.floor(i / 4) * 12, 6, "#2fbf71", { k: t < 99 ? [[t, { c: "#2fbf71" }], [t + 0.3, { c: "#4b5563", s: 0.8 }]] : [] });
      }),
      label("Start: 16 ☢️", 80, 24, 0.3),
      label("1 half-life: 8", 80, 38, 1.8),
      label("2 half-lives: 4", 80, 52, 3.5),
      label("3 half-lives: 2", 80, 66, 5.2),
    ],
    captions: [
      [0, "16 radioactive atoms…"],
      [1.6, "After one half-life, half have decayed: 8 left."],
      [3.3, "Halve again: 4."],
      [5, "And again: 2. Every half-life, halve it!"],
    ],
  };
}

function motor(): Demo {
  return {
    bg: "lab",
    dur: 7,
    actors: [
      box(14, 46, 14, 36, "#ff4f81", { round: 8 }),
      big("N", 14, 46, 0, { size: 7, tc: "#ffffff", s: 1, o: 1, k: [] }),
      box(86, 46, 14, 36, "#3a8dff", { round: 8 }),
      big("S", 86, 46, 0, { size: 7, tc: "#ffffff", s: 1, o: 1, k: [] }),
      box(50, 46, 34, 5, "#b45309", { round: 6, k: [[1.4, { r: 0 }], [7, { r: 1440 }]], ease: "linear" }),
      em("🔋", 50, 82, 10, { o: 0, k: fadeIn(1) }),
      label("Field + Current → MOTION 🔄", 50, 12, 1.8),
      label("Left hand: thuMb Motion · First Field · seCond Current", 50, 92, 3.6, undefined, { size: 2.8 }),
    ],
    captions: [
      [0, "A coil of wire sits between two magnets…"],
      [1.2, "Switch the current on — the coil is pushed round and spins!"],
      [3.6, "Fleming's left hand: thumb = motion, first finger = field, second finger = current."],
    ],
  };
}

function transformer(): Demo {
  return {
    bg: "lab",
    dur: 7,
    actors: [
      box(50, 46, 46, 44, "#9ca3af", { round: 8 }),
      box(50, 46, 26, 24, "#f6f3ff", { round: 4 }),
      ...[0, 1, 2, 3, 4, 5].map((i) => box(28, 32 + i * 5.6, 10, 2, "#b45309", { round: 999 })),
      ...[0, 1].map((i) => box(72, 42 + i * 8, 10, 2, "#b45309", { round: 999 })),
      em("🔌", 10, 46, 10),
      label("240 V · 1000 turns", 22, 12, 0.6),
      em("💡", 90, 46, 11, { f: "grayscale(1)", k: [[2, { f: "grayscale(1)" }], [2.4, { f: "none" }]] }),
      label("12 V · 50 turns", 80, 12, 2.4),
      label("Turns ÷ 20 → voltage ÷ 20", 50, 86, 3.6),
    ],
    captions: [
      [0, "240 volts flow through the coil with 1000 turns…"],
      [2.2, "The other coil has only 50 turns — one twentieth."],
      [3.6, "So the voltage is one twentieth too: 12 volts. Voltage ratio = turns ratio."],
    ],
  };
}

function straw(): Demo {
  return {
    bg: "lab",
    dur: 6.5,
    actors: [
      box(56, 58, 34, 52, "#bfe3ff88", { round: 14 }),
      box(56, 68, 34, 32, "#3a8dff55", { round: 14 }),
      box(48, 33, 2.4, 30, "#ff4f81", { r: -28, round: 4 }),
      box(58, 62, 2.4, 26, "#ff4f81", { r: -12, round: 4, o: 0.85 }),
      em("✨", 8, 6, 5, { o: 0, k: [[1.6, { o: 1, x: 8, y: 6 }], [2.8, { x: 46, y: 52 }], [3.8, { x: 58, y: 86 }], [4, { o: 0 }]], ease: "linear" }),
      label("The straw looks BENT at the surface", 50, 8, 0.6, 2.4),
      label("Fast → Slow: light bends Towards the normal", 50, 8, 2.8),
    ],
    captions: [
      [0, "A straw in a glass of water looks bent!"],
      [1.6, "Light slows down when it goes into water…"],
      [2.8, "…so it bends. Fast to Slow bends Towards the normal."],
    ],
  };
}

/* ───────── chemistry ───────── */
function meltFreeze(): Demo {
  return {
    bg: "sky",
    dur: 8,
    actors: [
      box(50, 52, 56, 70, "#dbeafe", { round: 18, o: 0, k: fadeIn(4.2) }),
      em("❄️", 30, 26, 6, { o: 0, k: fadeIn(4.4) }),
      em("❄️", 70, 26, 6, { o: 0, k: fadeIn(4.6) }),
      em("☀️", 15, 15, 15, { loop: "pulse", k: fadeOut(4.1) }),
      box(50, 70, 32, 6, "#3a8dffaa", { round: 999, s: 0, k: [[1.2, { s: 0 }], [3.6, { s: 1 }], [5, { s: 1 }], [6.6, { s: 0 }]] }),
      em("🧊", 50, 58, 18, { k: [[0.8, {}], [3.4, { sy: 0.2, y: 68, o: 0.6 }], [3.7, { o: 0 }], [5, { o: 0, sy: 0.2, y: 68 }], [6.6, { o: 1, sy: 1, y: 58 }]] }),
      em("💧", 45, 62, 5, { o: 0, k: [[1.6, { o: 0, y: 62 }], [1.9, { o: 1 }], [2.8, { y: 70, o: 0 }]] }),
      em("💧", 55, 62, 5, { o: 0, k: [[2.2, { o: 0, y: 62 }], [2.5, { o: 1 }], [3.4, { y: 70, o: 0 }]] }),
      label("🌡️ WARM → it MELTS", 50, 12, 1.4, 4),
      label("❄️ COLD → it FREEZES", 50, 12, 5.4),
    ],
    captions: [
      [0, "An ice cube in hot sunshine…"],
      [1.5, "Warm makes it MELT into water."],
      [4.3, "Now into the freezer…"],
      [5.6, "Cold makes it FREEZE back into ice!"],
    ],
  };
}

function boil(): Demo {
  return {
    bg: "kitchen",
    dur: 9,
    actors: [
      box(50, 82, 44, 6, "#4b5563", { round: 6 }),
      em("🔥", 50, 74, 9, { o: 0, k: fadeIn(0.4), loop: "flicker" }),
      box(50, 62, 38, 16, "#9ca3af", { round: 12 }),
      box(76, 58, 14, 3, "#6b7280", { round: 6 }),
      box(50, 58, 32, 7, "#3a8dffbb", { round: 6, sy: 0, k: [[1.4, { sy: 0 }], [3.2, { sy: 1 }]] }),
      ...[42, 50, 58].map((x) => em("🧊", x, 54, 8, { k: [[1, {}], [3, { sy: 0.2, y: 58, o: 0 }]] })),
      ...bubbles([42, 50, 58], 56, 4.3),
      em("♨️", 50, 34, 12, { o: 0, k: fadeIn(5.6), loop: "float" }),
      em("💨", 36, 26, 8, { o: 0, k: fadeIn(6), loop: "rise", loopDur: 2.4 }),
      label("SOLID 🧊", 18, 22, 0.5, 3),
      label("LIQUID 💧", 18, 22, 3.2, 5.5),
      label("GAS 💨", 18, 22, 5.8),
    ],
    captions: [
      [0, "Heat some ice in a pan…"],
      [1.5, "It melts: solid turns to liquid."],
      [4.3, "Keep heating — it starts to boil!"],
      [5.8, "Liquid turns into gas: steam."],
    ],
  };
}

function dissolve(race = false): Demo {
  const glass = (x: number): Actor[] => [box(x, 60, 26, 44, "#bfe3ff99", { round: 14 }), box(x, 64, 26, 36, "#3a8dff44", { round: 14 })];
  const dots = (x: number, c: string, settle: boolean, gone: number): Actor[] =>
    Array.from({ length: 7 }, (_, i) => {
      const fx = x - 8 + (i % 4) * 5 + (i > 3 ? 2.5 : 0);
      const k: Kf[] = [[0.4 + i * 0.08, { y: 18 }], [1.3 + i * 0.08, { y: 52 + (i % 3) * 6 }]];
      if (settle) k.push([2.4, { y: 76 + (i % 2) * 2 }]);
      else k.push([gone - 1.4, { o: 1 }], [gone, { o: 0, y: 60 }]);
      return box(fx, 18, 2.2, 3, c, { round: 999, k });
    });
  if (race)
    return {
      bg: "kitchen",
      dur: 8,
      actors: [
        ...glass(30),
        ...glass(70),
        ...dots(30, "#ffffff", false, 7.2),
        ...dots(70, "#ffffff", false, 2.8),
        em("🥄", 70, 42, 10, { k: [[1.4, { r: -20 }], [1.7, { r: 20 }], [2, { r: -20 }], [2.3, { r: 20 }], [2.6, { r: 0 }]] }),
        em("🔥", 70, 88, 7, { loop: "flicker" }),
        em("🧊", 30, 88, 7),
        label("Cold & still: sloooow", 30, 12, 3, undefined, { size: 2.6 }),
        label("Hot & stirred: FAST! 🏁", 70, 12, 2.8, undefined, { size: 2.6 }),
      ],
      captions: [
        [0, "Sugar into cold, still water… and hot, stirred water."],
        [2.8, "Hot and stirred: gone in no time!"],
        [5, "Cold and still takes much longer. Hot, stirred, small = faster."],
      ],
    };
  return {
    bg: "kitchen",
    dur: 7,
    actors: [
      ...glass(30),
      ...glass(70),
      ...dots(30, "#ffffff", false, 4.2),
      ...dots(70, "#d6a46a", true, 0),
      em("🥄", 30, 42, 10, { k: [[1.8, { r: -20 }], [2.1, { r: 20 }], [2.4, { r: -20 }], [2.7, { r: 20 }], [3, { r: 0 }]] }),
      em("🥄", 70, 42, 10, { k: [[1.8, { r: -20 }], [2.1, { r: 20 }], [2.4, { r: -20 }], [2.7, { r: 20 }], [3, { r: 0 }]] }),
      label("Sugar: DISSOLVES ✨", 30, 12, 4.2),
      label("Sand: stays 👀", 70, 12, 3.2),
    ],
    captions: [
      [0, "Sugar in one glass, sand in the other…"],
      [1.8, "Stir, stir, stir!"],
      [3.2, "The sand just sinks to the bottom."],
      [4.2, "The sugar has dissolved — it's still there, just too small to see!"],
    ],
  };
}

type FizzVariant = "volcano" | "mash" | "rate" | "reactivity" | "group1" | "neutral";

function fizz(v: FizzVariant): Demo {
  const beaker = (x: number, liquid = "#3a8dff44", w = 22): Actor[] => [box(x, 62, w, 40, "#e5e7ebcc", { round: 12 }), box(x, 68, w, 28, liquid, { round: 12 })];
  if (v === "volcano" || v === "neutral")
    return {
      bg: "kitchen",
      dur: 7,
      actors: [
        ...beaker(50, "#fde68a66", 24),
        em("🥄", 64, 24, 9, { r: -40, k: during(0.3, 1.4) }),
        ...Array.from({ length: 5 }, (_, i) => box(46 + i * 2, 30, 2, 2.6, "#ffffff", { round: 999, o: 0, k: [[0.8, { o: 1, y: 30 }], [1.4, { y: 76 }]] })),
        em("🫗", 70, 22, 11, { o: 0, r: -30, k: during(1.6, 2.6) }),
        ...bubbles([42, 48, 54, 58, 46, 52], 58, 2.4),
        box(50, 44, 24, 10, "#ffffffdd", { round: 999, o: 0, sy: 0.3, k: [[2.6, { o: 0, sy: 0.3 }], [3.6, { o: 1, sy: 1, y: 40 }]] }),
        em("🎈", 50, 30, 10, { o: 0, s: 0.3, k: [[3.6, { o: 0 }], [3.8, { o: 1 }], [6, { s: 1.4, y: 18 }]] }),
        label(v === "neutral" ? "Acid + carbonate → salt + water + CO₂" : "Acid + baking soda → CO₂ gas!", 50, 92, 3),
      ],
      captions:
        v === "neutral"
          ? [
              [0, "Add a carbonate to some acid…"],
              [2.4, "FIZZ! Carbon dioxide bubbles off."],
              [3.8, "Acid plus carbonate makes a salt, water and carbon dioxide."],
            ]
          : [
              [0, "Baking soda into a beaker…"],
              [1.6, "Pour in some vinegar…"],
              [2.4, "FIZZ! Bubbles of carbon dioxide gas."],
              [3.8, "So much gas, it blows up the balloon!"],
            ],
    };
  if (v === "mash")
    return {
      bg: "lab",
      dur: 7,
      actors: [
        ...beaker(40, "#bbf7d066", 14),
        em("🔩", 40, 76, 7),
        ...bubbles([37, 40, 43], 72, 0.8, 5.6),
        em("🔥", 40, 22, 8, { o: 0, k: during(3.4, 4.6), loop: "flicker" }),
        big("POP! 💥", 62, 22, 4.4, { size: 9 }),
        label("Metal + Acid → Salt + Hydrogen", 50, 92, 1.4),
        label("Squeaky pop = hydrogen!", 70, 40, 5),
      ],
      captions: [
        [0, "Drop some zinc into acid…"],
        [0.9, "Bubbles! The metal is making a gas."],
        [3.4, "Hold a lit splint to the top…"],
        [4.4, "Squeaky POP — it's hydrogen! Metal plus Acid gives Salt plus Hydrogen."],
      ],
    };
  if (v === "rate")
    return {
      bg: "lab",
      dur: 7,
      actors: [
        ...beaker(30),
        ...beaker(70),
        ...[26, 32].map((x) => box(x, 76, 5, 5, "#9ca3af", { round: 4 })),
        ...Array.from({ length: 8 }, (_, i) => box(64 + (i % 4) * 4, 76 + Math.floor(i / 4) * 2, 1.4, 1.8, "#9ca3af", { round: 999 })),
        ...bubbles([28], 70, 1, undefined),
        ...bubbles([62, 66, 70, 74, 78, 68], 70, 1),
        label("Big lumps: slow 🐢", 30, 12, 2, undefined, { size: 2.6 }),
        label("Powder: FAST 🐇", 70, 12, 2.4, undefined, { size: 2.6 }),
      ],
      captions: [
        [0, "The same acid, the same amount of marble…"],
        [1.2, "Big chips fizz slowly."],
        [2.4, "Powder has much more surface for the acid to attack — it fizzes fast!"],
      ],
    };
  const metals =
    v === "reactivity"
      ? [
          ["Cu", "#b45309", 0, "Copper: nothing"],
          ["Mg", "#9ca3af", 1, "Magnesium: slow fizz"],
          ["K", "#a78bfa", 2, "Potassium: WHOOSH! 🔥"],
        ]
      : [
          ["Li", "#d1d5db", 0.5, "Lithium: fizzes"],
          ["Na", "#e5e7eb", 1, "Sodium: whizzes about"],
          ["K", "#a78bfa", 2, "Potassium: bursts into flame 🔥"],
        ];
  return {
    bg: "lab",
    dur: 7.5,
    actors: metals.flatMap(([sym, c, level, text], i): Actor[] => {
      const x = 20 + i * 30;
      const t = 0.6 + i * 1.6;
      const lvl = Number(level);
      return [
        ...beaker(x, "#3a8dff44", 22),
        tile(String(sym), x, 30, String(c), { w: 9, o: 0, k: [[t, { o: 1, y: 30 }], [t + 0.5, { y: 58 }], ...(lvl >= 1 ? ([[t + 1.2, { x: x - 5 }], [t + 1.6, { x: x + 5 }], [t + 2, { x }]] as Kf[]) : [])] }),
        ...(lvl > 0 ? bubbles(lvl >= 1 ? [x - 4, x, x + 4] : [x], 60, t + 0.6) : []),
        ...(lvl >= 2 ? [em("🔥", x, 46, 9, { o: 0, k: fadeIn(t + 0.8), loop: "flicker", f: "hue-rotate(230deg)" })] : []),
        label(String(text), x, 12 + (i % 2) * 8, t + 0.8),
      ];
    }),
    captions:
      v === "reactivity"
        ? [
            [0, "Drop three metals into water…"],
            [1, "Copper: nothing happens."],
            [2.6, "Magnesium: slow bubbles."],
            [4.2, "Potassium: whoosh! The higher in the series, the more reactive."],
          ]
        : [
            [0, "Group 1 metals in water, going down the group…"],
            [1, "Lithium fizzes gently."],
            [2.6, "Sodium whizzes around."],
            [4.2, "Potassium bursts into flame! Further down group 1 = more reactive."],
          ],
  };
}

function rust(): Demo {
  const rusty = "sepia(1) saturate(4) hue-rotate(-25deg) brightness(0.85)";
  return {
    bg: "sky",
    dur: 7,
    actors: [
      ...drops([20, 50, 80], 6, 0.2),
      box(30, 62, 24, 40, "#bfe3ff99", { round: 12 }),
      box(70, 62, 24, 40, "#bfe3ff99", { round: 12 }),
      em("🔩", 30, 62, 12, { k: [[1, { f: "none" }], [5, { f: rusty }]] }),
      em("🔩", 70, 62, 12, { f: "hue-rotate(180deg) saturate(2)" }),
      label("Day 1", 50, 30, 0.3, 2),
      label("Day 3", 50, 30, 2.2, 3.9),
      label("Day 7", 50, 30, 4.1),
      label("Iron + water + air = RUST 🟠", 30, 92, 5, undefined, { size: 2.6 }),
      label("Painted: no rust ✨", 72, 92, 5.4, undefined, { size: 2.6 }),
    ],
    captions: [
      [0, "Two iron bolts left out in the wet…"],
      [2.2, "Day by day, the bare one turns orange…"],
      [5, "Iron plus water plus air makes rust. The painted nail is protected!"],
    ],
  };
}

function waterCycle(): Demo {
  return {
    bg: "sky",
    dur: 8,
    actors: [
      box(22, 86, 46, 28, "#3a8dff"),
      path("M54 52 L78 22 L100 52 Z", "transparent", { fill: "#7c8a6a" }),
      em("☀️", 10, 12, 14, { loop: "pulse" }),
      ...[12, 22, 32].map((x, i) => em("〰️", x, 62, 5, { o: 0, k: during(0.6 + i * 0.2, 3), loop: "rise", loopDur: 1.8, loopDelay: i * 0.3 })),
      em("☁️", 52, 16, 8, { s: 0.6, k: [[1.6, { s: 0.6 }], [3, { s: 2 }], [3.4, { f: "brightness(0.7)" }]] }),
      ...drops([70, 76, 82, 88], 24, 3.6),
      path("M80 52 C 68 62, 56 66, 44 70", "#3a8dff", { stroke: 2.4, o: 0, k: fadeIn(5) }),
      label("EVAPORATION ☀️", 24, 48, 0.8, 7.6),
      label("CONDENSATION ☁️", 40, 6, 2.4, 7.6),
      label("PRECIPITATION 🌧️", 84, 10, 3.8, 7.6),
      label("COLLECTION 🏞️", 60, 80, 5.2),
    ],
    captions: [
      [0, "The Sun warms the sea: water EVAPORATES into vapour."],
      [2.4, "High up it cools and CONDENSES into clouds."],
      [3.8, "The drops get heavy and fall: PRECIPITATION."],
      [5.2, "Rivers COLLECT it and carry it back to the sea. Every Cloud Pours Constantly!"],
    ],
  };
}

function dryFaster(): Demo {
  return {
    bg: "sky",
    dur: 7,
    actors: [
      box(50, 76, 46, 7, "#3a8dffaa", { round: 999, k: [[0.6, {}], [5.6, { sx: 0.05, sy: 0.3, o: 0.3 }]] }),
      em("☀️", 14, 14, 14, { loop: "pulse" }),
      em("🌬️", 86, 40, 12, { o: 0, k: fadeIn(1.6), loop: "float" }),
      ...[40, 50, 60].map((x, i) => em("〰️", x, 66, 5, { o: 0, k: during(0.8 + i * 0.2, 5.6), loop: "rise", loopDur: 1.6, loopDelay: i * 0.3 })),
      label("WARM ☀️", 26, 36, 0.6),
      label("WINDY 🌬️", 70, 22, 1.8),
      label("WIDE ↔️", 50, 54, 3),
    ],
    captions: [
      [0, "A puddle on a warm day…"],
      [1.6, "Add some wind…"],
      [3, "…and spread it out wide."],
      [4.2, "Warm, windy, wide — the water evaporates fast!"],
    ],
  };
}

function indicator(neutral = false): Demo {
  const beaker = (x: number, k: Kf[], w = 18): Actor => box(x, 64, w, 32, "#e5e7eb", { round: 12, k });
  if (neutral)
    return {
      bg: "lab",
      dur: 7,
      actors: [
        beaker(50, [[0.4, { c: "#e5e7eb" }], [0.8, { c: "#ef4444" }], [2.2, {}], [2.6, { c: "#f97316" }], [3.4, {}], [3.8, { c: "#facc15" }], [4.6, {}], [5, { c: "#22c55e" }]], 26),
        em("🧪", 72, 26, 10, { r: -35, o: 0, k: during(1.8, 5.2) }),
        ...[2.1, 3.3, 4.5].map((t) => em("💧", 60, 34, 4, { o: 0, k: [[t, { o: 1, y: 34 }], [t + 0.4, { y: 52, o: 0 }]] })),
        label("ACID 🍋 (red)", 50, 14, 0.8, 4.8),
        label("NEUTRAL ✅ pH 7 (green)", 50, 14, 5.1),
      ],
      captions: [
        [0, "Acid with indicator is red…"],
        [2, "Add alkali, drop by drop…"],
        [5, "Green! Neutral. Acid plus alkali makes salt plus water."],
      ],
    };
  const dropper = em("💧", 22, 30, 6, { o: 0, k: [[0.4, { o: 1 }], [1.6, {}], [2, { x: 50 }], [3.2, {}], [3.6, { x: 78 }], [4.4, {}], [4.8, { o: 0 }]] });
  return {
    bg: "lab",
    dur: 7,
    actors: [
      em("🍋", 22, 88, 7),
      em("💧", 50, 88, 7),
      em("🧼", 78, 88, 7),
      beaker(22, [[1, { c: "#e5e7eb" }], [1.4, { c: "#ef4444" }]]),
      beaker(50, [[2.6, { c: "#e5e7eb" }], [3, { c: "#22c55e" }]]),
      beaker(78, [[4.2, { c: "#e5e7eb" }], [4.6, { c: "#8b5cf6" }]]),
      dropper,
      label("ACID · pH 2", 22, 12, 1.4, undefined, { size: 3 }),
      label("NEUTRAL · pH 7", 50, 12, 3, undefined, { size: 3 }),
      label("ALKALI · pH 10", 78, 12, 4.6, undefined, { size: 3 }),
    ],
    captions: [
      [0, "Add indicator to lemon juice, water and soap…"],
      [1.4, "Lemon turns red — an acid, below 7."],
      [3, "Water stays green — neutral, pH 7."],
      [4.6, "Soap turns purple — an alkali, above 7!"],
    ],
  };
}

function candleJar(): Demo {
  return {
    bg: "lab",
    dur: 7,
    actors: [
      em("🕯️", 50, 62, 18),
      em("🔥", 50, 42, 8, { loop: "flicker", k: [[2, { s: 1 }], [3.6, { s: 0.3 }], [4, { o: 0, s: 0 }]] }),
      box(50, -30, 30, 56, "#bfe3ff55", { round: 16, z: 3, k: [[1, { y: -30 }], [1.8, { y: 50 }]] }),
      em("💨", 50, 30, 7, { o: 0, k: fadeIn(4.1), loop: "rise", loopDur: 2 }),
      label("HEAT 🔥", 16, 24, 0.2),
      label("FUEL 🕯️", 84, 24, 0.4),
      label("OXYGEN 💨", 50, 8, 0.6, 3.6),
      label("No OXYGEN ❌ → fire goes out", 50, 8, 4),
    ],
    captions: [
      [0, "A fire needs heat, fuel and oxygen."],
      [1, "Put a jar over the candle…"],
      [2.2, "The oxygen inside gets used up…"],
      [4, "…and the flame goes out!"],
    ],
  };
}

function atomParts(): Demo {
  const nucleus = [
    [47, 46, true],
    [53, 46, false],
    [50, 51, true],
    [44, 51, false],
    [56, 51, true],
    [50, 41, false],
  ] as const;
  return {
    bg: "space",
    dur: 7,
    actors: [
      ...nucleus.map(([x, y, p], i) => atom(p ? "+" : "", x, y, 5.5, p ? "#ff4f81" : "#9ca3af", { o: 0, s: 0, k: popIn(0.4 + i * 0.25), tc: "#ffffff" })),
      { kind: "orbit", e: "3", x: 50, y: 48, w: 52, c: "#8b5cf6", o: 0, k: fadeIn(2.6), loopDur: 5 },
      label("Protons + (red)", 20, 20, 0.8),
      label("Neutrons: no charge (grey)", 22, 82, 1.6),
      label("Electrons − whizz around", 78, 14, 2.8),
    ],
    captions: [
      [0, "In the middle, the nucleus…"],
      [0.8, "Protons are Positive…"],
      [1.6, "…Neutrons are Neutral…"],
      [2.8, "…and Electrons are nEgative, whizzing around outside."],
    ],
  };
}

function atomShells(ion = false): Demo {
  const actors: Actor[] = [
    atom("Na", 50, 50, 11, "#ff8a3d", { tc: "#ffffff" }),
    { kind: "orbit", e: "2", x: 50, y: 50, w: 26, c: "#8b5cf6", o: 0, k: fadeIn(0.6), loopDur: 3 },
    { kind: "orbit", e: "8", x: 50, y: 50, w: 46, c: "#8b5cf6", o: 0, k: fadeIn(1.8), loopDur: 5 },
    { kind: "orbit", e: "1", x: 50, y: 50, w: 66, c: "#8b5cf6", o: 0, k: ion ? during(3, 4.4) : fadeIn(3), loopDur: 7 },
    label("2", 20, 30, 0.8, 1.9),
    label("2, 8", 20, 30, 2, 3),
    label(ion ? "2, 8, 1 → loses 1 → Na⁺ (2, 8)" : "2, 8, 1 → sodium: 3 shells, 1 outer", 50, 92, 3.2),
  ];
  if (ion) actors.push(box(83, 50, 2.6, 3.4, "#3a8dff", { round: 999, o: 0, k: [[4.2, { o: 1 }], [5.4, { x: 104, y: 20 }]] }), big("Na⁺", 50, 50, 5, { size: 6, tc: "#ffc93c" }));
  return {
    bg: "space",
    dur: 7,
    actors,
    captions: ion
      ? [
          [0, "Sodium's electrons fill shells: 2, then 8, then 1."],
          [4.2, "It gives away that lonely outer electron…"],
          [5, "…11 protons, 10 electrons: a sodium ion, Na plus!"],
        ]
      : [
          [0, "Electrons fill the shells from the inside out."],
          [0.8, "2 in the first…"],
          [2, "…8 in the second…"],
          [3.2, "…and 1 left over. 2, 8, 1 — that's sodium!"],
        ],
  };
}

function isotope(): Demo {
  const nucleus = Array.from({ length: 12 }, (_, i) => atom("", 44 + (i % 4) * 4, 42 + Math.floor(i / 4) * 5, 5, i % 2 ? "#9ca3af" : "#ff4f81", { o: 0, s: 0, k: popIn(0.3 + i * 0.12) }));
  return {
    bg: "space",
    dur: 7,
    actors: [
      ...nucleus,
      atom("", 90, 20, 5, "#9ca3af", { o: 0, k: [[3.2, { o: 1 }], [4.2, { x: 54, y: 57 }]] }),
      label("Carbon-12: 6 protons + 6 neutrons", 50, 12, 1.8, 4.2),
      label("Carbon-13: 6 + 7 — an isotope!", 50, 12, 4.4),
      label("neutrons = mass − atomic number", 50, 86, 5),
    ],
    captions: [
      [0, "Carbon's nucleus: 6 protons and 6 neutrons — mass 12."],
      [3.2, "Add one more neutron…"],
      [4.4, "Still carbon (6 protons), but mass 13. Neutrons = mass minus atomic number."],
    ],
  };
}

function periodic(): Demo {
  const syms = ["H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar", "K", "Ca"];
  const words = ["Happy", "Hens", "Lick", "Berries", "Boring", "Cows", "Nibble", "On", "Fresh", "Nettles", "Naughty", "Magpies", "Always", "Sing", "Pretty", "Songs", "Clever", "Arctic", "Kangaroos", "Can"];
  return {
    bg: "paper",
    dur: 8,
    actors: syms.flatMap((s, i): Actor[] => {
      const x = 7 + (i % 10) * 9.6;
      const y = i < 10 ? 32 : 66;
      const t = 0.3 + i * 0.3;
      return [tile(s, x, y, i < 10 ? "#8b5cf6" : "#3a8dff", { w: 8, o: 0, s: 0, k: popIn(t), tc: "#ffffff" }), big(words[i], x, y + 10, t + 0.1, { size: 2.2 })];
    }),
    captions: [
      [0, "Happy Hens Lick Berries, Boring Cows Nibble On Fresh Nettles…"],
      [3.3, "…Naughty Magpies Always Sing Pretty Songs; Clever Arctic Kangaroos Can!"],
      [6.5, "Each word starts with the element's symbol, in order."],
    ],
  };
}

function ionic(): Demo {
  return {
    bg: "space",
    dur: 7,
    actors: [
      atom("Na", 28, 50, 16, "#ff8a3d", { tc: "#ffffff", k: [[3.6, {}], [4.4, { x: 41 }]] }),
      atom("Cl", 72, 50, 16, "#2fbf71", { tc: "#ffffff", k: [[3.6, {}], [4.4, { x: 59 }]] }),
      box(37, 36, 2.6, 3.4, "#3a8dff", { round: 999, k: [[1, {}], [2.4, { x: 63, y: 36 }], [3.6, {}], [4.4, { x: 50 }]] }),
      big("+", 28, 30, 2.6, { size: 7, tc: "#ffc93c", k: [[2.6, { o: 0, s: 0 }], [2.9, { o: 1, s: 1 }], [3.6, {}], [4.4, { x: 41 }]] }),
      big("−", 72, 30, 2.6, { size: 7, tc: "#ffc93c", k: [[2.6, { o: 0, s: 0 }], [2.9, { o: 1, s: 1 }], [3.6, {}], [4.4, { x: 59 }]] }),
      label("Na LOSES an electron: Oxidation Is Loss", 50, 10, 1.2, 3.4),
      label("Cl GAINS it: Reduction Is Gain", 50, 88, 2.4),
      label("Na⁺Cl⁻ — opposites attract!", 50, 10, 4.4),
    ],
    captions: [
      [0, "Sodium has one spare outer electron…"],
      [1.2, "It hands it over to chlorine. Oxidation Is Loss…"],
      [2.4, "…Reduction Is Gain."],
      [4.4, "Now Na plus and Cl minus attract — salt!"],
    ],
  };
}

function crissCross(): Demo {
  return {
    bg: "paper",
    dur: 7,
    actors: [
      tile("Al", 34, 30, "#8b5cf6", { w: 14, tc: "#ffffff" }),
      tile("O", 66, 30, "#ef4444", { w: 14, tc: "#ffffff" }),
      big("3+", 44, 20, 0.3, { size: 6, tc: "#5b21b6", k: [[0.3, { o: 0, s: 0 }], [0.6, { o: 1, s: 1 }], [1.6, {}], [3, { x: 74, y: 40 }], [3.4, { o: 0 }]] }),
      big("2−", 76, 20, 0.3, { size: 6, tc: "#b91c1c", k: [[0.3, { o: 0, s: 0 }], [0.6, { o: 1, s: 1 }], [1.6, {}], [3, { x: 42, y: 40 }], [3.4, { o: 0 }]] }),
      big("Al₂O₃", 50, 66, 3.6, { size: 13, tc: "#1f1640" }),
      label("Swap the charge numbers and drop them down", 50, 88, 1.6),
      label("2 × (+3) = +6 · 3 × (−2) = −6 ✔", 50, 12, 4.6),
    ],
    captions: [
      [0, "Aluminium ions are 3 plus; oxide ions are 2 minus."],
      [1.6, "Swap the numbers and drop them down…"],
      [3.6, "Al₂O₃! Plus 6 and minus 6 cancel out."],
    ],
  };
}

function covalent(): Demo {
  return {
    bg: "space",
    dur: 6.5,
    actors: [
      atom("H", 22, 50, 14, "#e5e7eb", { k: [[0.6, {}], [2.2, { x: 43 }]] }),
      atom("H", 78, 50, 14, "#e5e7eb", { k: [[0.6, {}], [2.2, { x: 57 }]] }),
      box(50, 46, 2.4, 3.2, "#3a8dff", { round: 999, o: 0, k: fadeIn(2.3) }),
      box(50, 54, 2.4, 3.2, "#3a8dff", { round: 999, o: 0, k: fadeIn(2.3) }),
      big("H₂", 50, 26, 2.8, { size: 10, tc: "#ffc93c" }),
      label("HOFBrINCl: H₂ O₂ F₂ Br₂ I₂ N₂ Cl₂ come in pairs", 50, 86, 3.6),
    ],
    captions: [
      [0, "Two hydrogen atoms, each one electron short…"],
      [2.3, "They share a pair of electrons…"],
      [2.8, "…and become H₂, a twin! HOFBrINCl elements always pair up."],
    ],
  };
}

function compoundBuild(): Demo {
  return {
    bg: "paper",
    dur: 8,
    actors: [
      tile("Na", 18, 30, "#ff8a3d", { w: 10, tc: "#fff", k: [[0.6, {}], [1.4, { x: 38 }]] }),
      tile("Cl", 82, 30, "#2fbf71", { w: 10, tc: "#fff", k: [[0.6, {}], [1.4, { x: 50 }]] }),
      label("sodium chlor-IDE: just 2 elements", 50, 14, 1.6),
      tile("Cu", 14, 70, "#b45309", { w: 10, tc: "#fff", o: 0, k: [...fadeIn(3), [3.6, {}], [4.4, { x: 32 }]] }),
      tile("S", 86, 70, "#facc15", { w: 10, o: 0, k: [...fadeIn(3), [3.6, {}], [4.4, { x: 44 }]] }),
      ...[0, 1, 2, 3].map((i) => tile("O", 60 + i * 9, 92, "#ef4444", { w: 7, tc: "#fff", o: 0, k: [...fadeIn(4.2), [4.6, {}], [5.4, { x: 55 + i * 7, y: 70 }]] })),
      label("copper sulf-ATE: oxygen joined in!", 50, 54, 5.6),
    ],
    captions: [
      [0, "Sodium and chlorine join: sodium chloride — -ide means just two elements."],
      [3, "Copper, sulfur… and four oxygens join in…"],
      [5.6, "…copper sulfate! -ate means oxygen is in there too."],
    ],
  };
}

function mixtureCompound(): Demo {
  const pos = Array.from({ length: 10 }, (_, i) => [22 + (i % 5) * 14, i < 5 ? 40 : 62] as const);
  return {
    bg: "lab",
    dur: 8,
    actors: [
      ...pos.map(([x, y], i) =>
        atom("", x, y, 6, i % 2 ? "#facc15" : "#6b7280", {
          k: i % 2 ? [[5, {}], [6, { x: x - 6 }]] : [[1.2, {}], [1.8, { y: 18 }], [2.8, {}], [3.4, { y }], [5, {}], [6, { x: x + 1 }]],
        }),
      ),
      em("🧲", 50, 8, 10, { o: 0, k: during(1, 3) }),
      em("🔥", 50, 88, 9, { o: 0, k: fadeIn(4.2), loop: "flicker" }),
      label("MIXTURE: iron + sulfur, not joined (a magnet separates them)", 50, 92, 1, 4),
      label("Heat → COMPOUND: iron sulfide, joined!", 50, 8, 6),
    ],
    captions: [
      [0, "Iron and sulfur stirred together: a mixture."],
      [1.2, "A magnet pulls the iron out — they weren't joined."],
      [4.2, "Now heat them…"],
      [6, "They join chemically: iron sulfide, a compound!"],
    ],
  };
}

function stateSymbols(): Demo {
  const items = [
    ["🧊", "(s)", "solid"],
    ["💧", "(l)", "liquid"],
    ["💨", "(g)", "gas"],
    ["🧂💧", "(aq)", "dissolved"],
  ] as const;
  return {
    bg: "paper",
    dur: 6.5,
    actors: items.flatMap(([e, sym, word], i): Actor[] => {
      const x = 14 + i * 24;
      const t = 0.4 + i * 1.1;
      return [em(e, x, 40, 12, { o: 0, s: 0, k: popIn(t) }), big(sym, x, 64, t + 0.4, { size: 7, tc: "#5b21b6" }), big(word, x, 76, t + 0.5, { size: 3 })];
    }),
    captions: [
      [0, "s for solid, l for liquid, g for gas…"],
      [3.7, "…and aq — aqua — for dissolved in water!"],
    ],
  };
}

function gasTests(): Demo {
  return {
    bg: "lab",
    dur: 8,
    actors: [
      box(18, 60, 10, 40, "#e5e7ebcc", { round: 999 }),
      em("🔥", 18, 30, 7, { o: 0, k: during(0.6, 1.6), loop: "flicker" }),
      big("POP!", 18, 18, 1.6, { size: 7 }),
      box(50, 60, 10, 40, "#e5e7ebcc", { round: 999 }),
      em("🔥", 50, 30, 4, { o: 0, f: "brightness(0.6)", k: [[2.8, { o: 1, s: 0.6 }], [3.6, { s: 1.6, f: "none" }]] }),
      big("relights!", 50, 18, 3.6, { size: 5 }),
      box(82, 64, 18, 30, "#e5e7eb", { round: 12, k: [[5, { c: "#e5e7eb" }], [6.2, { c: "#f8fafc" }]] }),
      ...bubbles([78, 82, 86], 66, 4.8),
      big("milky!", 82, 30, 6, { size: 5 }),
      label("Hydrogen", 18, 92, 0.6),
      label("Oxygen", 50, 92, 2.8),
      label("Carbon dioxide", 82, 92, 4.8),
    ],
    captions: [
      [0, "Hydrogen: a lit splint goes POP!"],
      [2.8, "Oxygen: a glowing splint bursts back into flame."],
      [4.8, "Carbon dioxide: bubble it through limewater and it turns milky."],
    ],
  };
}

function electrolysis(): Demo {
  return {
    bg: "lab",
    dur: 7.5,
    actors: [
      box(50, 66, 64, 40, "#bfdbfe", { round: 12 }),
      box(32, 54, 5, 46, "#6b7280", { round: 4 }),
      box(68, 54, 5, 46, "#6b7280", { round: 4 }),
      box(68, 70, 5.4, 14, "#b45309", { round: 4, o: 0, k: fadeIn(3.8, 1) }),
      em("🔋", 50, 16, 10),
      path("M24 12 H33 V20", "#1f1640", { stroke: 1 }),
      path("M76 12 H67 V20", "#1f1640", { stroke: 1 }),
      label("+ ANODE", 22, 30, 0.4),
      label("− CATHODE", 80, 30, 0.6),
      ...[0, 1].map((i) => atom("Cu²⁺", 46 + i * 6, 62 + i * 10, 8, "#b45309", { tc: "#fff", k: [[1, {}], [3.4, { x: 63, y: 64 + i * 8, o: 0.2 }]] })),
      ...[0, 1].map((i) => atom("Cl⁻", 54 - i * 6, 70 - i * 10, 8, "#2fbf71", { tc: "#fff", k: [[1, {}], [3.4, { x: 37, y: 62 + i * 8, o: 0.2 }]] })),
      ...bubbles([30, 33, 36], 56, 3.6),
      label("PANIC: Positive Anode, Negative Is Cathode", 50, 92, 4.4),
    ],
    captions: [
      [0, "Electricity flows through copper chloride solution."],
      [1, "Positive copper ions swim to the negative cathode…"],
      [2, "…negative chloride ions swim to the positive anode."],
      [3.8, "Copper coats the cathode; chlorine bubbles off the anode!"],
    ],
  };
}

function separate(): Demo {
  return {
    bg: "lab",
    dur: 8,
    actors: [
      box(50, 40, 46, 3, "#9ca3af", { o: 0, k: during(0, 2.6), loop: "jiggle", loopDur: 0.12 }),
      ...[42, 56].map((x) => em("🪨", x, 33, 6, { o: 0, k: during(0, 2.6) })),
      ...Array.from({ length: 6 }, (_, i) => box(40 + i * 4, 38, 1.6, 2, "#d6a46a", { round: 999, o: 0, k: [[0, { o: 0 }], [0.3, { o: 1 }], [0.6 + i * 0.15, { y: 38 }], [1.6 + i * 0.15, { y: 68 }], [2.6, { o: 0 }]] })),
      box(50, 72, 34, 8, "#e5e7eb", { round: 10, o: 0, k: during(0, 2.6) }),
      label("SIEVE: big bits stay on top", 50, 12, 0.3, 2.6),
      path("M38 22 L62 22 L52 40 L52 48 L48 48 L48 40 Z", "transparent", { fill: "#e5e7eb", o: 0, k: during(2.7, 5.3) }),
      ...[0, 1, 2].map((i) => box(48 + i * 2, 33, 1.6, 2, "#d6a46a", { round: 999, o: 0, k: during(2.8, 5.3) })),
      ...drops([50], 66, 3.2, 5.3),
      box(50, 80, 22, 16, "#bfe3ff", { round: 10, o: 0, k: during(2.7, 5.3) }),
      label("FILTER: sand caught, water through", 50, 12, 2.8, 5.3),
      box(50, 66, 30, 8, "#9ca3af", { round: 999, o: 0, k: fadeIn(5.4) }),
      em("🔥", 50, 80, 8, { o: 0, k: fadeIn(5.4), loop: "flicker" }),
      em("♨️", 50, 48, 8, { o: 0, k: during(5.6, 7), loop: "rise", loopDur: 1.6 }),
      ...[44, 50, 56].map((x, i) => em("✨", x, 62, 4, { o: 0, k: fadeIn(6.6 + i * 0.15) })),
      label("EVAPORATE: water leaves, salt crystals stay", 50, 12, 5.4),
    ],
    captions: [
      [0, "Sieve: pebbles stay, sand falls through."],
      [2.7, "Filter: sand gets caught, the water drips through."],
      [5.4, "Evaporate: heat away the water and salt crystals are left!"],
    ],
  };
}

function kitchenHeat(): Demo {
  return {
    bg: "kitchen",
    dur: 7.5,
    actors: [
      ...[22, 50, 78].map((x) => em("🔥", x, 74, 7, { loop: "flicker" })),
      em("🍞", 22, 52, 14, { k: [[0.6, { f: "none" }], [2, { f: "sepia(0.9) saturate(2.2) brightness(0.75)" }]] }),
      em("🌽", 50, 52, 14, { o: 0, k: [...fadeIn(2.2), [3.4, { o: 1 }], [3.6, { o: 0 }]] }),
      em("🍿", 50, 52, 14, { o: 0, s: 0.3, k: [[3.5, { o: 0, s: 0.3 }], [3.8, { o: 1, s: 1.2 }], [4, { s: 1 }]] }),
      em("🥚", 78, 52, 14, { o: 0, k: [...fadeIn(4.3), [5.2, { o: 1 }], [5.4, { o: 0 }]] }),
      em("🍳", 78, 52, 14, { o: 0, k: fadeIn(5.3) }),
      label("Bread → toast", 22, 24, 1.8, undefined, { size: 2.8 }),
      label("Corn → POPCORN!", 50, 24, 3.6, undefined, { size: 2.8 }),
      label("Egg → cooked egg", 78, 24, 5.4, undefined, { size: 2.8 }),
    ],
    captions: [
      [0, "Heat changes things!"],
      [1.8, "Bread turns into toast…"],
      [3.6, "…corn pops into popcorn…"],
      [5.4, "…and an egg cooks."],
    ],
  };
}

function reversible(): Demo {
  return {
    bg: "kitchen",
    dur: 8,
    actors: [
      em("🧊", 16, 32, 11, { o: 0, k: popIn(0.3) }),
      big("→", 33, 32, 0.8, { size: 6 }),
      em("💧", 50, 32, 11, { o: 0, k: popIn(1.1) }),
      big("→", 67, 32, 1.6, { size: 6 }),
      em("🧊", 84, 32, 11, { o: 0, k: popIn(1.9) }),
      label("🔁 CAN change back", 50, 12, 2.4),
      em("🥚", 16, 70, 11, { o: 0, k: popIn(3.6) }),
      big("→", 33, 70, 4.1, { size: 6 }),
      em("🍳", 50, 70, 11, { o: 0, k: popIn(4.4) }),
      big("→", 67, 70, 4.9, { size: 6 }),
      em("🥚", 84, 70, 11, { o: 0, f: "grayscale(1)", k: popIn(5.2) }),
      big("❌", 84, 70, 5.6, { size: 12 }),
      label("🆕 New stuff made — can't change back", 50, 52, 5.9),
    ],
    captions: [
      [0, "Melt ice into water… freeze it again: back to ice!"],
      [2.4, "That change CAN be undone."],
      [3.6, "Cook an egg… can you un-cook it?"],
      [5.9, "No! Cooking makes new stuff — it can't change back."],
    ],
  };
}

function air(): Demo {
  return {
    bg: "sky",
    dur: 7,
    actors: [
      em("😮‍💨", 18, 38, 14),
      em("💨", 30, 38, 6, { o: 0, k: [[0.6, { o: 1, x: 28 }], [1.6, { x: 38, o: 0 }], [1.7, { x: 28, o: 1 }], [2.6, { x: 38, o: 0 }]] }),
      em("🎈", 46, 34, 14, { s: 0.3, k: [[0.6, { s: 0.3 }], [3, { s: 1.2 }]] }),
      box(76, 74, 40, 30, "#3a8dff66", { round: 12 }),
      em("🍾", 76, 30, 12, { r: 90, k: [[3.4, {}], [4.2, { y: 70 }]] }),
      ...bubbles([72, 76, 80], 66, 4.4),
      label("Air fills the balloon!", 44, 12, 2.6),
      label("Bubbles = air escaping!", 72, 44, 4.8),
    ],
    captions: [
      [0, "Blow into a balloon — you can't see air, but it fills it up!"],
      [3.4, "Push an 'empty' bottle under water…"],
      [4.4, "…bubbles! It was full of air all along."],
    ],
  };
}

function sponge(): Demo {
  return {
    bg: "kitchen",
    dur: 7,
    actors: [
      box(30, 74, 36, 7, "#3a8dffaa", { round: 999, k: [[1.6, {}], [3.2, { sx: 0.05, o: 0 }]] }),
      em("🧽", 30, 26, 14, { k: [[0.6, {}], [1.4, { y: 66 }], [3.2, { f: "brightness(0.75) saturate(1.5)" }], [3.8, { y: 40 }]] }),
      em("🛍️", 76, 56, 16),
      ...[70, 78].map((x, i) => em("💧", x, 40, 5, { o: 0, k: [[4.2 + i * 0.3, { o: 1, y: 40 }], [5.2 + i * 0.3, { y: 72, x: x + 6 }]] })),
      label("Sponge SOAKS IT UP", 30, 12, 2.6),
      label("Plastic: WATERPROOF", 76, 12, 4.6),
    ],
    captions: [
      [0, "Press a sponge onto a puddle…"],
      [2.6, "It soaks the water up into its tiny holes!"],
      [4.2, "Water on a plastic bag just runs off — it's waterproof."],
    ],
  };
}

function mould(): Demo {
  return {
    bg: "kitchen",
    dur: 7,
    actors: [
      em("🫗", 28, 20, 12, { r: -30, o: 0, k: during(0.3, 2.8) }),
      box(44, 40, 2, 26, "#ff8a3d", { round: 4, o: 0, k: during(0.8, 2.6) }),
      big("☆", 50, 66, 0.2, { size: 30, tc: "#1f1640" }),
      em("⭐", 50, 66, 22, { o: 0, k: fadeIn(2.4, 0.8) }),
      box(50, 52, 60, 80, "#bfdbfe88", { round: 18, o: 0, k: during(3.6, 5.2) }),
      em("❄️", 50, 20, 9, { o: 0, k: during(3.6, 5.2) }),
      label("The juice fills the star shape", 50, 10, 2, 3.5),
      label("Frozen: a STAR ice lolly! ⭐", 50, 10, 5.4),
    ],
    captions: [
      [0, "Pour juice into a star-shaped mould…"],
      [2, "The liquid spreads to fill the shape."],
      [3.6, "Into the freezer…"],
      [5.4, "Out comes a star! Liquids take the shape of their container."],
    ],
  };
}

function safety(): Demo {
  return {
    bg: "kitchen",
    dur: 7,
    actors: [
      box(28, 44, 40, 52, "#c08a52", { round: 12 }),
      em("🧴", 28, 52, 13, { k: [[4, {}], [4.8, { y: 18, x: 74 }]] }),
      em("☠️", 32, 40, 5, { k: [[4, {}], [4.8, { y: 8, x: 78 }]] }),
      em("🤚", 76, 64, 12, { k: [[0.6, {}], [1.6, { x: 40 }], [2.4, {}], [2.8, { x: 80 }]] }),
      em("🛑", 50, 40, 22, { o: 0, k: [[1.7, { o: 0, s: 0 }], [2, { o: 1, s: 1.15 }], [2.2, { s: 1 }], [3, { o: 1 }], [3.3, { o: 0 }]] }),
      em("🧑", 86, 54, 18, { o: 0, k: fadeIn(3.4) }),
      label("Not food? NEVER in your mouth!", 50, 88, 2),
      label("A grown-up puts it up high 👍", 50, 10, 5),
    ],
    captions: [
      [0, "A bottle from under the sink…"],
      [1.8, "STOP! If it's not food, it never goes in your mouth."],
      [3.4, "Tell a grown-up — they'll put it somewhere safe."],
    ],
  };
}

function materials(): Demo {
  return {
    bg: "sky",
    dur: 8,
    actors: [
      em("🪟", 18, 46, 18),
      ...[0, 0.5].map((d) => em("✨", 4, 46, 4, { o: 0, k: [[0.6 + d, { o: 1 }], [1.8 + d, { x: 32, o: 0 }]] })),
      label("GLASS: see-through", 18, 18, 1, undefined, { size: 2.6 }),
      em("🧥", 50, 50, 18, { o: 0, k: fadeIn(2.6) }),
      ...drops([46, 54], 26, 2.8),
      label("PLASTIC: waterproof", 50, 18, 3.4, undefined, { size: 2.6 }),
      em("🍳", 82, 50, 16, { o: 0, k: fadeIn(5) }),
      em("🔥", 82, 68, 8, { o: 0, k: fadeIn(5), loop: "flicker" }),
      label("METAL: strong", 82, 18, 5.6, undefined, { size: 2.6 }),
    ],
    captions: [
      [0, "A window must let light through — glass!"],
      [2.6, "A raincoat must keep rain out — plastic!"],
      [5, "A pan must take the heat — metal! Pick the material for the job."],
    ],
  };
}

function rocks(): Demo {
  return {
    bg: "sky",
    dur: 8.5,
    actors: [
      em("🌋", 18, 48, 22),
      box(26, 80, 16, 6, "#f97316", { round: 999, o: 0, k: [[0.6, { o: 0 }], [1, { o: 1 }], [2, { c: "#f97316" }], [2.8, { c: "#4b5563" }]] }),
      label("IGNEOUS: cooled lava", 22, 12, 2.4),
      ...["#e0b25b", "#a16207", "#9ca3af"].map((c, i) => box(56, 80 - i * 7, 22, 6.5, c, { o: 0, k: [[3 + i * 0.5, { o: 0, y: 20 }], [3.4 + i * 0.5, { o: 1, y: 80 - i * 7 }]] })),
      em("🐚", 60, 73, 5, { o: 0, k: fadeIn(4.4) }),
      label("SEDIMENTARY: squashed layers", 56, 40, 4.4),
      box(86, 74, 14, 14, "#9ca3af", { round: 6, o: 0, k: [[5.8, { o: 0 }], [6.1, { o: 1 }], [6.8, { c: "#9ca3af", sx: 1 }], [7.6, { c: "#f5f5f4", sx: 0.8 }]] }),
      em("➡️", 74, 74, 5, { o: 0, k: fadeIn(6.4) }),
      em("⬅️", 98, 74, 5, { o: 0, k: fadeIn(6.4) }),
      label("METAMORPHIC: morphed", 84, 52, 7.2),
    ],
    captions: [
      [0, "Lava cools and hardens: igneous rock, from fire."],
      [3, "Layers of sand and shells pile up and squash: sedimentary rock."],
      [5.8, "Heat and squeeze a rock deep down — it morphs: metamorphic!"],
    ],
  };
}

function particleStates(): Demo {
  const grid = (cx: number): Actor[] => Array.from({ length: 9 }, (_, i) => atom("", cx - 6 + (i % 3) * 6, 58 + Math.floor(i / 3) * 8, 5, "#3a8dff", { loop: "jiggle", loopDur: 0.25, loopDelay: i * 0.05 }));
  const liquid = (cx: number): Actor[] =>
    Array.from({ length: 9 }, (_, i) => {
      const x = cx - 8 + (i % 4) * 5.5;
      const y = 62 + Math.floor(i / 4) * 7;
      return atom("", x, y, 5, "#3a8dff", { k: [0.5, 1.8, 3.1, 4.4, 5.7].map((t, j): Kf => [t, { x: x + (j % 2 ? 2.5 : -2.5), y: y + (j % 2 ? -1 : 1) }]) });
    });
  const gas = (cx: number): Actor[] =>
    Array.from({ length: 5 }, (_, i) => {
      const pts = [
        [cx - 9, 36],
        [cx + 9, 50],
        [cx - 6, 74],
        [cx + 8, 76],
        [cx - 9, 56],
        [cx + 6, 34],
      ];
      return atom("", pts[i][0], pts[i][1], 5, "#3a8dff", { k: Array.from({ length: 10 }, (_, j): Kf => [0.4 + j * 0.65, { x: pts[(i + j + 1) % 6][0], y: pts[(i + j + 1) % 6][1] }]), ease: "linear" });
    });
  return {
    bg: "night",
    dur: 7,
    actors: [
      ...[20, 50, 80].map((x) => box(x, 57, 26, 54, "#ffffff14", { round: 12 })),
      ...grid(20),
      ...liquid(50),
      ...gas(80),
      label("SOLID", 20, 14, 0.3),
      big("vibrate in place", 20, 22, 0.5, { size: 2.6, tc: "#ffffff" }),
      label("LIQUID", 50, 14, 1.2),
      big("slide past", 50, 22, 1.4, { size: 2.6, tc: "#ffffff" }),
      label("GAS", 80, 14, 2.1),
      big("zoom everywhere", 80, 22, 2.3, { size: 2.6, tc: "#ffffff" }),
    ],
    captions: [
      [0, "In a solid, particles are packed in rows, just jiggling."],
      [1.2, "In a liquid, they still touch but slide past each other."],
      [2.1, "In a gas, they're far apart, zooming in every direction!"],
    ],
  };
}

function concentration(): Demo {
  const dots = (cx: number, n: number, t: number): Actor[] => Array.from({ length: n }, (_, i) => atom("", cx - 8 + (i % 4) * 5.5, 56 + Math.floor(i / 4) * 7, 3.6, "#8b5cf6", { o: 0, s: 0, k: popIn(t + i * 0.12) }));
  return {
    bg: "lab",
    dur: 6.5,
    actors: [
      box(28, 64, 26, 44, "#bfe3ff99", { round: 14 }),
      box(72, 64, 26, 44, "#bfe3ff99", { round: 14 }),
      ...dots(28, 4, 0.5),
      ...dots(72, 14, 1.4),
      label("250 cm³ · 0.5 mol → 2 mol/dm³", 28, 20, 3.4),
      label("same volume, MORE particles → more concentrated", 50, 92, 4),
    ],
    captions: [
      [0, "Two beakers, the same amount of water…"],
      [1.4, "Pack more particles into the right one…"],
      [4, "More moles in the same volume = more concentrated. Concentration = moles ÷ volume."],
    ],
  };
}

function equilibrium(): Demo {
  const mol = (x: number, y: number, c: string, rest: Partial<Actor>) => atom("", x, y, 5, c, rest);
  return {
    bg: "lab",
    dur: 7.5,
    actors: [
      box(50, 50, 84, 50, "#ffffff", { round: 16 }),
      box(50, 50, 0.6, 46, "#1f164033"),
      ...[0, 1, 2, 3].map((i) => mol(20 + (i % 2) * 10, 40 + Math.floor(i / 2) * 14, "#8b5cf6", { k: i < 2 ? [[2.6, {}], [3.6, { x: 62 + i * 10, y: 47, c: "#2fbf71" }]] : [] })),
      ...[0, 1].map((i) => mol(66 + i * 12, 58, "#2fbf71", {})),
      box(50, 22, 84, 3, "#1f1640", { round: 4, k: [[2, {}], [2.6, { y: 30 }]] }),
      em("⬇️", 50, 12, 8, { o: 0, k: fadeIn(1.8) }),
      label("N₂ + 3H₂ (4 molecules)", 26, 82, 0.4),
      label("2NH₃ (2 molecules)", 74, 82, 0.6),
      label("Squeeze → shifts to the side with FEWER gas molecules", 50, 94, 3.8),
    ],
    captions: [
      [0, "Four gas molecules on the left, two on the right."],
      [1.8, "Squeeze it — raise the pressure…"],
      [3, "The equilibrium fights back: it shifts to the side with fewer molecules."],
    ],
  };
}

function percentBar(): Demo {
  return {
    bg: "paper",
    dur: 6.5,
    actors: [
      box(50, 50, 80, 14, "#e5e7eb", { round: 8 }),
      box(40, 50, 60, 14, "#1f1640", { round: 8, o: 0, k: fadeIn(0.8) }),
      big("C = 12", 40, 50, 1.1, { size: 5, tc: "#ffffff" }),
      box(80, 50, 20, 14, "#3a8dff", { round: 8, o: 0, k: fadeIn(1.8) }),
      big("H = 4", 80, 50, 2.1, { size: 4.4, tc: "#ffffff" }),
      label("CH₄: Mr = 16", 50, 24, 0.3),
      big("12 ÷ 16 × 100 = 75% carbon", 50, 76, 3.2, { size: 5.6, tc: "#5b21b6" }),
    ],
    captions: [
      [0, "Methane, CH₄, has a total mass of 16."],
      [0.8, "Carbon makes up 12 of it…"],
      [1.8, "…hydrogen the other 4."],
      [3.2, "12 out of 16 is 75% carbon."],
    ],
  };
}

function weighMoles(): Demo {
  return {
    bg: "lab",
    dur: 7,
    actors: [
      path("M47 60 L53 60 L50 48 Z", "transparent", { fill: "#6b7280" }),
      box(50, 64, 80, 2.4, "#6b7280", { r: -8, round: 4, k: [[3.4, { r: -8 }], [4, { r: 0 }]] }),
      em("💧", 24, 52, 12, { k: [[3.4, {}], [4, { y: 56 }]] }),
      label("36 g of water", 24, 34, 0.4),
      tile("18 g", 70, 50, "#8b5cf6", { w: 9, tc: "#fff", o: 0, k: [...fadeIn(1.2), [3.4, {}], [4, { y: 54 }]] }),
      tile("18 g", 80, 50, "#8b5cf6", { w: 9, tc: "#fff", o: 0, k: [...fadeIn(2.2), [3.4, {}], [4, { y: 54 }]] }),
      label("1 mol of H₂O = 18 g (Mr)", 74, 28, 1.4),
      big("n = 36 ÷ 18 = 2 mol", 50, 86, 4.4, { size: 6.4, tc: "#5b21b6" }),
    ],
    captions: [
      [0, "36 grams of water on the scale…"],
      [1.2, "One mole of water weighs 18 grams…"],
      [2.2, "…two moles balance it!"],
      [4.4, "Moles = mass ÷ Mr: 36 ÷ 18 = 2."],
    ],
  };
}

function thermometers(): Demo {
  return {
    bg: "lab",
    dur: 7,
    actors: [
      em("🧤", 24, 60, 18),
      box(42, 52, 4, 44, "#ffffff", { round: 999 }),
      box(42, 66, 2.6, 10, "#ef4444", { round: 999, k: [[0.8, {}], [3, { sy: 3, y: 52 }]] }),
      label("EXO: heat EXITS → hot! 🔥", 30, 14, 2),
      em("🧊", 66, 60, 16),
      box(84, 52, 4, 44, "#ffffff", { round: 999 }),
      box(84, 60, 2.6, 22, "#3a8dff", { round: 999, k: [[3.8, {}], [5.8, { sy: 0.35, y: 67 }]] }),
      label("ENDO: heat ENTERS → cold! ❄️", 72, 30, 4.6),
    ],
    captions: [
      [0, "A hand warmer reaction gives heat OUT to the surroundings…"],
      [2, "Exothermic: heat EXITS — it feels hot."],
      [3.8, "An instant ice pack takes heat IN…"],
      [4.6, "Endothermic: heat ENTERS — it feels cold!"],
    ],
  };
}

function bondEnergy(): Demo {
  return {
    bg: "space",
    dur: 7.5,
    actors: [
      atom("H", 22, 36, 8, "#e5e7eb", { k: [[1.2, {}], [1.8, { x: 14, y: 30 }], [3.4, {}], [4.2, { x: 42, y: 62 }]] }),
      atom("H", 30, 36, 8, "#e5e7eb", { k: [[1.2, {}], [1.8, { x: 36, y: 30 }], [3.4, {}], [4.2, { x: 58, y: 62 }]] }),
      atom("O", 66, 36, 10, "#ef4444", { tc: "#fff", k: [[1.2, {}], [1.8, { x: 60, y: 30 }], [3.4, {}], [4.2, { x: 50, y: 54 }]] }),
      atom("O", 76, 36, 10, "#ef4444", { tc: "#fff", k: [[1.2, {}], [1.8, { x: 84, y: 30 }], [3.4, {}], [4.4, { x: 94, y: 10, o: 0.2 }]] }),
      em("🔥", 50, 14, 8, { o: 0, k: during(1, 2.4), loop: "flicker" }),
      label("BREAKING bonds takes energy IN", 50, 92, 1.2, 3.2),
      ...[0, 1, 2, 3, 4].map((i) => em("✨", 50, 58, 5, { o: 0, k: [[4.3, { o: 1, x: 50, y: 58 }], [5.4, { x: 50 + 30 * Math.cos(i * 1.26), y: 58 + 30 * Math.sin(i * 1.26), o: 0 }]] })),
      label("MAKING bonds gives MORE energy OUT → exothermic", 50, 92, 4.4),
    ],
    captions: [
      [0, "To react, the old bonds must break — that takes energy in."],
      [3.4, "New bonds form…"],
      [4.4, "…giving energy out. More out than in? Exothermic! Making EXO, Breaking ENDO."],
    ],
  };
}

function molecule(): Demo {
  const hs = [
    [50, 20],
    [26, 68],
    [74, 68],
    [56, 60],
  ] as const;
  return {
    bg: "space",
    dur: 6.5,
    actors: [
      ...hs.map(([x, y], i) => path(`M50 37.5 L${x} ${y * 0.75}`, "#ffffff88", { stroke: 0.8, o: 0, k: fadeIn(0.6 + i * 0.3) })),
      atom("C", 50, 50, 12, "#1f2937", { tc: "#fff" }),
      ...hs.map(([x, y], i) => atom("H", x, y, 8, "#e5e7eb", { o: 0, s: 0, k: popIn(0.6 + i * 0.3), loop: "float", loopDur: 3 + i * 0.4 })),
      label("4 pairs push as far apart as possible", 50, 90, 2),
      big("109.5°", 74, 30, 3, { size: 6, tc: "#ffc93c" }),
    ],
    captions: [
      [0, "Carbon shares four pairs of electrons with four hydrogens."],
      [2, "The pairs repel each other and spread out in 3D…"],
      [3, "…making a tetrahedron with 109.5° between the bonds."],
    ],
  };
}

function carbonChain(groups = false): Demo {
  if (groups)
    return {
      bg: "paper",
      dur: 7,
      actors: [
        tile("C", 38, 50, "#1f2937", { w: 10, tc: "#fff" }),
        tile("C", 54, 50, "#1f2937", { w: 10, tc: "#fff" }),
        ...[
          [38, 32],
          [38, 68],
          [26, 50],
          [54, 32],
          [54, 68],
        ].map(([x, y]) => tile("H", x, y, "#e5e7eb", { w: 7 })),
        tile("H", 68, 50, "#e5e7eb", { w: 7, k: fadeOut(1.4) }),
        tile("OH", 92, 50, "#ef4444", { w: 9, tc: "#fff", o: 0, k: [...fadeIn(1.2), [1.4, {}], [2.2, { x: 69 }]] }),
        label("Ethane", 50, 12, 0.3, 2.2),
        label("+ –OH → ethanOL: an alcohol 🍷", 50, 12, 2.4),
        label("-ane alkane · -ene alkene · -ol alcohol · -oic acid", 50, 88, 3.6, undefined, { size: 2.8 }),
      ],
      captions: [
        [0, "Ethane: two carbons, all single bonds."],
        [1.2, "Swap a hydrogen for an O H group…"],
        [2.4, "…and it becomes ethanol, an alcohol! The ending tells you the family."],
      ],
    };
  const names = ["Methane CH₄", "Ethane C₂H₆", "Propane C₃H₈", "Butane C₄H₁₀"];
  const words = ["Monkeys", "Eat", "Peanut", "Butter"];
  return {
    bg: "paper",
    dur: 8,
    actors: [
      ...[0, 1, 2, 3].flatMap((i): Actor[] => {
        const x = 24 + i * 17;
        const t = 0.4 + i * 1.5;
        return [
          tile("C", x, 50, "#1f2937", { w: 9, tc: "#fff", o: 0, s: 0, k: popIn(t) }),
          tile("H", x, 32, "#e5e7eb", { w: 6, o: 0, k: fadeIn(t + 0.3) }),
          tile("H", x, 68, "#e5e7eb", { w: 6, o: 0, k: fadeIn(t + 0.3) }),
          label(`${words[i]} → ${names[i]}`, 50, 10, t + 0.2, i === 3 ? undefined : t + 1.5),
        ];
      }),
      tile("H", 12, 50, "#e5e7eb", { w: 6, o: 0, k: fadeIn(0.7) }),
      tile("H", 36, 50, "#e5e7eb", { w: 6, o: 0, k: [...fadeIn(0.7), [1.8, { o: 1 }], [1.9, { x: 90, o: 0 }]] }),
      tile("H", 88, 50, "#e5e7eb", { w: 6, o: 0, k: fadeIn(5.2) }),
    ],
    captions: [
      [0, "One carbon: METHane — Monkeys."],
      [1.9, "Two: ETHane — Eat."],
      [3.4, "Three: PROPane — Peanut."],
      [4.9, "Four: BUTane — Butter!"],
    ],
  };
}

export const SCIENCE_DEMOS: Record<string, () => Demo> = {
  // physics
  "push-pull": pushPull,
  "float-sink": () => floatSink(),
  magnets: () => magnetPick(),
  "shadow-side": () => shadow(true),
  "loud-quiet": drum,
  "roll-slide": rollSlide,
  "light-sources": () => lightBounce(),
  "magnet-poles": poles,
  seasons,
  "push-harder": kickPower,
  roygbiv: prism,
  planets,
  conductors: () => circuit("conductor"),
  lightning: storm,
  "spin-orbit": earthSpin,
  "shadow-size": () => shadow(),
  friction,
  "mirror-angle": () => lightBounce(true),
  "circuit-loop": () => circuit("loop"),
  "moon-phases": moonPhases,
  "sound-travel": soundJar,
  pitch: strings,
  "dst-triangle": () => car("dst"),
  "weight-ten": () => scaleWeigh(),
  moments: seesaw,
  "ohms-law": () => circuit("brighter"),
  "density-float": () => floatSink(true),
  "em-spectrum": spectrum,
  "kmh-ms": () => car("kmh"),
  "series-parallel": () => circuit("series"),
  "energy-stores": bowArrow,
  pressure,
  "wave-equation": wave,
  "moon-weight": () => scaleWeigh(true),
  efficiency: bulbEfficiency,
  "heat-transfer": heatTransfer,
  electromagnet: () => magnetPick(true),
  refraction: straw,
  suvat: () => car("suvat"),
  "ke-square": braking,
  "power-i2r": () => circuit("hot"),
  "free-fall": drop,
  fleming: motor,
  "half-life": halfLife,
  momentum: carts,
  transformer,
  gpe: liftDrop,
  "charge-flow": () => circuit("charge"),
  "specific-heat": kettle,
  resistors: () => circuit("resistor"),
  // chemistry
  "melt-freeze": meltFreeze,
  "solid-liquid-gas": particleStates,
  dissolve: () => dissolve(),
  "not-food": safety,
  rusty: rust,
  fizz: () => fizz("volcano"),
  "heat-changes": kitchenHeat,
  "air-is-real": air,
  "soak-up": sponge,
  "liquid-shape": mould,
  "ph-scale": () => indicator(),
  reversible,
  "state-changes": boil,
  "material-job": materials,
  "water-cycle": waterCycle,
  separating: separate,
  "indicator-colours": () => indicator(),
  "fire-triangle": candleJar,
  "dry-faster": dryFaster,
  "dissolve-faster": () => dissolve(true),
  "rock-types": rocks,
  "first-20": periodic,
  "ide-ate": compoundBuild,
  "ion-charge": () => atomShells(true),
  "criss-cross": crissCross,
  mash: () => fizz("mash"),
  diatomic: covalent,
  neutrons: isotope,
  "group-trends": () => fizz("group1"),
  "state-symbols": stateSymbols,
  "gas-tests": gasTests,
  "ion-electrons": () => atomShells(true),
  "element-compound-mixture": mixtureCompound,
  "atom-parts": atomParts,
  "electron-shells": () => atomShells(),
  neutralisation: () => indicator(true),
  "rate-factors": () => fizz("rate"),
  "oil-rig": ionic,
  panic: electrolysis,
  "mole-triangle": weighMoles,
  reactivity: () => fizz("reactivity"),
  "exo-endo": thermometers,
  vsepr: molecule,
  concentration,
  "organic-prefixes": () => carbonChain(),
  "le-chatelier": equilibrium,
  "percent-mass": percentBar,
  "bond-energy": bondEnergy,
  "functional-groups": () => carbonChain(true),
};

function moonPhases(): Demo {
  const phases = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"];
  return {
    bg: "night",
    dur: 8,
    actors: [
      ...phases.map((p, i) => em(p, 50, 44, 26, { o: 0, k: i === 7 ? fadeIn(0.3 + i * 0.85) : during(0.3 + i * 0.85, 1.15 + i * 0.85) })),
      ...phases.map((p, i) => em(p, 14 + i * 10.3, 82, 6, { o: 0, k: fadeIn(0.3 + i * 0.85) })),
      label("D-shape → GROWING", 50, 10, 1, 3.6),
      label("O → FULL", 50, 10, 3.7, 4.5),
      label("C-shape → SHRINKING", 50, 10, 4.6),
    ],
    captions: [
      [0, "Watch the Moon over a month…"],
      [1, "Lit on the right, like a D — it's growing."],
      [3.7, "A full O!"],
      [4.6, "Lit on the left, like a C — it's shrinking. D, O, C!"],
    ],
  };
}
