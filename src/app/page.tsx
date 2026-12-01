import Link from "next/link";
import { Logo } from "@/components/site/Logo";
import { SiteFooter } from "@/components/site/SiteFooter";
import { AGE_TIERS, TIERS } from "@/lib/tiers";
import { REGIONS, REGION_INFO } from "@/lib/regions";
import { WORLDS, WORLD_INFO } from "@/lib/curriculum";

const LOOP = [
  { emoji: "🧸", title: "Play", text: "Start with a toy, a kitchen item or a street scene — never a formula." },
  { emoji: "🔍", title: "Observe", text: "Tweak one thing. Watch what changes. Spot the pattern yourself." },
  { emoji: "🏠", title: "Connect", text: "“Where is this in my house?” Every idea links back to daily life." },
  { emoji: "🏆", title: "Master", text: "Formulas unlock after the “Aha!”. Then teach it, and keep it for life." },
];

const LENSES: Record<(typeof AGE_TIERS)[number], { maths: string; gravity: string; chemistry: string }> = {
  sprouts: {
    maths: "Number blocks that snap and split, and shape hunts: the cookie is a circle, the honeycomb is hexagons.",
    gravity: "Drop feathers vs bowling balls into puddles. Flip to the Moon and watch them race.",
    chemistry: "Tap the sun onto an ice cube: ice → water → cloud → rain.",
  },
  explorers: {
    maths: "Slice pizzas so friends get fair shares (fractions) and paint mirror-perfect butterflies.",
    gravity: "Seesaw challenges: can two cats balance one dog?",
    chemistry: "Kitchen Alchemy: lemon + baking soda inflates a balloon. Why?",
  },
  builders: {
    maths: "Bounce lasers off mirrors to master angles; crack percentages as the Store Discount Detective.",
    gravity: "Design a skatepark & loop-the-loop where PE turns into KE without derailing.",
    chemistry: "The Atomic Forge: drag 2–5 of all 118 elements into the dome to craft salt, rust, glass and phone batteries.",
  },
  masters: {
    maths: "Price a lemonade empire with quadratics & compound interest; design bridges with trigonometry.",
    gravity: "Car braking with friction vectors, F = ma and escape-velocity launches.",
    chemistry: "Balance equations, read exo/endothermic energy curves, run the Haber process.",
  },
};

const FAQ = [
  {
    q: "What ages is Knowva for?",
    a: `Ages ${TIERS.sprouts.ages[0]}–${TIERS.masters.ages[1]}. The same concepts are shown through four lenses — ${AGE_TIERS.map((t) => `${TIERS[t].name} (${TIERS[t].ages[0]}–${TIERS[t].ages[1]})`).join(", ")} — so siblings can explore the same idea at their own depth, and anyone can switch lens at any time.`,
  },
  {
    q: "Does it follow my child's school curriculum?",
    a: `Yes. Every discovery is mapped to ${REGIONS.map((r) => `${REGION_INFO[r].flag} ${REGION_INFO[r].frameworks}`).join("; ")}. The parent dashboard shows exactly which outcomes your child has met.`,
  },
  {
    q: "What information do you collect about my child?",
    a: "Almost nothing: an age, a country and a nickname picked from a safe word list. We never ask for real names, emails or photos of people, leaderboards show nicknames only, and you can delete everything from the parent dashboard in one click.",
  },
  {
    q: "Is it just screen time?",
    a: "Each activity starts from something real — a kitchen, a bike, a puddle — and ends with “where is this in your house?”, so kids keep spotting the ideas off-screen. Sessions are short: the Daily 60 review takes one minute.",
  },
  {
    q: "How does the AI helper work?",
    a: "Nova is a tutor that asks guiding questions instead of handing out answers, follows strict child-safety rules, and only sees what's happening in the current activity. Kids can also teach ideas back to Bloop, the alien pet — the best way to lock learning in.",
  },
  {
    q: "Will progress be saved?",
    a: "Yes — XP, mastered concepts, reviews and discoveries are saved automatically and come back as 3-, 14- and 30-day review puzzles so nothing is forgotten. No email or password needed.",
  },
  {
    q: "Does it work on phones and tablets?",
    a: "Yes. Everything is touch-friendly, with big tap targets, voice read-aloud for younger children and a layout that adapts from small phones to large screens.",
  },
] as const;

const BOOSTERS = [
  {
    emoji: "🗣️",
    title: "Language Quest",
    text: "Every topic comes with words in German, Spanish, Italian and English — hear them spoken, then play short Duolingo-style lessons with Bloop.",
  },
  {
    emoji: "👾",
    title: "Teach Your AI Pet",
    text: "Prove mastery by explaining it to Bloop, a confused alien. Teaching locks in ~90% retention.",
  },
  {
    emoji: "⏰",
    title: "60-Second Daily Puzzles",
    text: "Concepts resurface after 3, 14 and 30 days as quick challenges, so they stick for life.",
  },
  {
    emoji: "📸",
    title: "Snap & Ask",
    text: "Photograph a toaster, a leaf or a bike gear and see the maths, physics and chemistry inside.",
  },
];

export default function HomePage() {
  return (
    <>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm font-bold md:flex" aria-label="Main">
          <a href="#how" className="hover:text-grape">How it works</a>
          <a href="#lenses" className="hover:text-grape">Ages 2–16</a>
          <a href="#worlds" className="hover:text-grape">Worlds</a>
          <a href="#faq" className="hover:text-grape">FAQ</a>
          <Link href="/parents" className="hover:text-grape">Parents</Link>
        </nav>
        <Link href="/start" className="btn btn-primary text-base">Start playing</Link>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-16 pt-8 md:grid-cols-[1.2fr_1fr]">
          <div className="space-y-6">
            <span className="chip bg-sun/30 text-ink">✨ The tuition-killer for ages 2–16</span>
            <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              Play with how the <span className="text-grape">world</span> works.
            </h1>
            <p className="max-w-xl text-lg text-ink-soft">
              Knowva turns everyday life into an interactive Maths, Physics &amp; Chemistry playground. No rote
              memorisation, no fear, no expensive tuition — just toys, kitchens, streets and a Socratic AI
              companion who asks the right question at the right moment.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/start" className="btn btn-sun">Start the adventure →</Link>
              <a href="#how" className="btn btn-ghost">See how it works</a>
            </div>
            <ul className="flex flex-wrap gap-2 pt-2 text-sm font-semibold text-ink-soft">
              {REGIONS.map((r) => (
                <li key={r} className="chip bg-paper ring-2 ring-ink/10">
                  {REGION_INFO[r].flag} {REGION_INFO[r].frameworks}
                </li>
              ))}
            </ul>
          </div>
          <HeroArt />
        </section>

        {/* Loop */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-16">
          <h2 className="font-display text-4xl font-bold">The Knowva loop</h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            Tuition thrives on worksheets. We thrive on “Aha!”. Every lesson follows the same four beats.
          </p>
          <ol className="mt-8 grid gap-4 md:grid-cols-4">
            {LOOP.map((step, i) => (
              <li key={step.title} className="card relative p-6">
                <span className="absolute -top-3 left-6 chip bg-ink text-white">{i + 1}</span>
                <div className="text-4xl" aria-hidden>{step.emoji}</div>
                <h3 className="mt-3 font-display text-2xl font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-ink-soft">{step.text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <Pillar emoji="🧃" title="Zero-jargon first contact">
              Never a definition first. A real toy or kitchen item comes first; formulas unlock only after the pattern
              is discovered.
            </Pillar>
            <Pillar emoji="🦉" title="A Socratic tutor, not an answer key">
              Nova asks guiding questions, nudges a simulation slider or paints a visual hint — so the child owns the
              “Aha!”.
            </Pillar>
            <Pillar emoji="🗺️" title="Invisible curriculum mapping">
              Kids just play. Behind the scenes every concept maps to EYFS–GCSE, Common Core &amp; NGSS, ACARA F–10
              and NEP 2020 / CBSE / ICSE.
            </Pillar>
          </div>
        </section>

        {/* Lenses */}
        <section id="lenses" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-16">
          <h2 className="font-display text-4xl font-bold">One concept engine. Four lenses.</h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            A 2-year-old and a 16-year-old can&apos;t use the same interface — but they can explore the same idea.
          </p>
          <div className="mt-8 grid gap-4 lg:grid-cols-4 md:grid-cols-2">
            {AGE_TIERS.map((t) => {
              const tier = TIERS[t];
              return (
                <article key={t} className="card flex flex-col gap-3 p-6">
                  <div className="flex items-center justify-between">
                    <span className={`chip ${tier.accent}`}>{tier.emoji} {tier.name}</span>
                    <span className="text-sm font-bold text-ink-soft">{tier.ages[0]}–{tier.ages[1]} yrs</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold">{tier.paradigm}</h3>
                  <p className="text-sm text-ink-soft">{tier.description}</p>
                  <div className="mt-auto space-y-3 border-t-2 border-dashed border-ink/10 pt-3 text-sm">
                    <p><span className="label block">Maths &amp; numbers</span>{LENSES[t].maths}</p>
                    <p><span className="label block">Gravity &amp; forces</span>{LENSES[t].gravity}</p>
                    <p><span className="label block">Chemistry &amp; matter</span>{LENSES[t].chemistry}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Worlds */}
        <section id="worlds" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-16">
          <h2 className="font-display text-4xl font-bold">Three worlds to explore</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {WORLDS.map((w) => (
              <Link
                key={w}
                href={`/play/${w}`}
                className={`group relative overflow-hidden rounded-3xl bg-linear-to-br ${WORLD_INFO[w].gradient} p-7 text-white shadow-[0_6px_0_0_rgb(31_22_64/0.25)] transition hover:-translate-y-1`}
              >
                <div className="text-5xl transition group-hover:scale-110" aria-hidden>{WORLD_INFO[w].emoji}</div>
                <h3 className="mt-4 font-display text-2xl font-bold">{WORLD_INFO[w].name}</h3>
                <p className="mt-1 text-white/90">{WORLD_INFO[w].tagline}</p>
                <span className="mt-4 inline-block font-bold">Enter world →</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Boosters */}
        <section className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="font-display text-4xl font-bold">Learning that sticks</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {BOOSTERS.map((b) => (
              <Pillar key={b.title} emoji={b.emoji} title={b.title}>{b.text}</Pillar>
            ))}
          </div>
        </section>

        {/* FAQ — plain static markup so it is part of the prerendered page on every load */}
        <section id="faq" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-16">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">Questions grown-ups ask</h2>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {FAQ.map((f) => (
              <details key={f.q} className="card group p-5 open:bg-paper">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-lg font-semibold">
                  {f.q}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-cream text-xl transition group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="mt-3 text-sm text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-6 py-10">
          <div className="card flex flex-col items-start gap-4 bg-ink p-10 text-white md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold">Ready to play?</h2>
              <p className="mt-1 text-white/80">Pick a nickname, tell us your age, and jump into your first world. Free.</p>
            </div>
            <Link href="/start" className="btn btn-sun">Let&apos;s go! 🚀</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function Pillar({ emoji, title, children }: { emoji: string; title: string; children: React.ReactNode }) {
  return (
    <article className="card p-6">
      <div className="text-3xl" aria-hidden>{emoji}</div>
      <h3 className="mt-3 font-display text-xl font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-ink-soft">{children}</p>
    </article>
  );
}

function HeroArt() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md" aria-hidden>
      <div className="absolute inset-6 rounded-full border-4 border-dashed border-grape/30 animate-spin-slow" />
      <div className="absolute inset-16 rounded-full bg-linear-to-br from-sun/60 to-berry/40 blur-2xl" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="grid size-40 place-items-center rounded-full bg-paper text-7xl shadow-[0_10px_0_0_rgb(31_22_64/0.12)] animate-float">
          🌍
        </div>
      </div>
      {[
        { e: "⚗️", c: "left-4 top-10" },
        { e: "🎢", c: "right-6 top-4" },
        { e: "🍕", c: "right-0 bottom-16" },
        { e: "🧲", c: "left-0 bottom-10" },
        { e: "📐", c: "left-1/2 -bottom-2" },
      ].map((b, i) => (
        <span
          key={b.e}
          className={`absolute ${b.c} grid size-16 place-items-center rounded-2xl bg-paper text-3xl shadow-[0_5px_0_0_rgb(31_22_64/0.12)] animate-float`}
          style={{ animationDelay: `${i * 0.7}s` }}
        >
          {b.e}
        </span>
      ))}
    </div>
  );
}
