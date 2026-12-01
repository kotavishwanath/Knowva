"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import { completeLanguageLesson, setTargetLanguage } from "@/app/actions/languages";
import { LANGS, LANG_INFO, PACKS, learnedCount, normalize, stripArticle, type Lang, type LanguageState, type Pack, type Word } from "@/lib/languages";
import { buildLesson, dueWords, shuffle, type Exercise } from "@/lib/lesson-plan";
import type { AgeTier } from "@/lib/tiers";
import { buzz } from "@/components/play/useSpeak";
import { useDictation } from "@/components/play/useDictation";
import { useMastery } from "@/components/play/MasteryProvider";
import { useProgress } from "@/components/play/ProgressProvider";
import { rememberLearningLang, speakIn } from "@/components/play/speakIn";
import { SpeakButton, SpeakerIcon } from "@/components/play/SpeakButton";

const ZIGZAG = [0, 48, 72, 48, 0, -48, -72, -48];

/** Duolingo-style language learning with Bloop: a path of topic packs, short lessons, streaks and spaced review. */
export function LanguageQuest({ tier, today }: { tier: AgeTier; today: string }) {
  const progress = useProgress();
  // Language state lives in the client progress store — the same store
  // /parents reads — so words, XP and streaks can never disagree with it.
  const [state, setState] = useState(() => progress.state.languages);
  const [lang, setLang] = useState<Lang>(progress.state.languages.target ?? "de");
  const [lesson, setLesson] = useState<{ pack: Pack | null; plan: Exercise[] } | null>(null);
  const dictation = useDictation(() => {}, LANG_INFO[lang].voice);
  const young = tier === "sprouts";
  const prog = state.langs[lang];
  const due = dueWords(state, lang, today).length;
  const streakAlive = state.streak.last !== null && state.streak.count > 0;
  const discovered = Object.keys(progress.state.mastery);
  const recommended = new Set(PACKS.filter((p) => p.concepts.some((c) => discovered.includes(c))).map((p) => p.id));
  const order = [PACKS[0], ...PACKS.slice(1).filter((p) => recommended.has(p.id)), ...PACKS.slice(1).filter((p) => !recommended.has(p.id))];
  const nextUp = order.find((p) => (prog?.crowns[p.id] ?? 0) === 0) ?? order[0];

  // Keep the path in sync with the store (e.g. a lesson finished in this
  // tab, or progress changed in another tab) whenever no lesson is open.
  useEffect(() => {
    if (!lesson) setState(progress.state.languages);
  }, [progress.state.languages, lesson]);

  function pickLang(l: Lang) {
    setLang(l);
    rememberLearningLang(l);
    speakIn(LANG_INFO[l].hello, l);
    progress.setLanguages({ ...progress.state.languages, target: l });
    void setTargetLanguage(l);
  }

  function start(pack: Pack | null) {
    const canListen = !!window.speechSynthesis;
    const plan = buildLesson({ pack, lang, state, today, young, canListen, canSpeak: dictation.supported || !young });
    setLesson({ pack, plan });
  }

  if (lesson) {
    return (
      <LessonRunner
        key={`${lesson.pack?.id ?? "practice"}-${lang}`}
        lang={lang}
        pack={lesson.pack}
        plan={lesson.plan}
        young={young}
        onExit={(next) => {
          if (next) setState(next);
          setLesson(null);
        }}
      />
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section className="card space-y-5 p-4 sm:p-6" aria-label="Language path">
        <div className="flex items-start gap-3">
          <span className="animate-float text-5xl" aria-hidden>👾</span>
          <div className="min-w-0 flex-1 rounded-2xl bg-grape/10 px-4 py-3 text-sm">
            <p className="mb-1 flex flex-wrap items-center gap-2 font-display text-xl font-bold">
              {LANG_INFO[lang].hello}
              <SpeakButton text={LANG_INFO[lang].hello} lang={lang} size="sm" />
            </p>
            <p>Bloop wants to talk to Earthlings everywhere! Pick a language and learn the words for the things you play with. Tap the blue speaker to hear any word. 🌍</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Language to learn">
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={lang === l}
              onClick={() => pickLang(l)}
              className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-2 font-display font-semibold transition ${lang === l ? "bg-ink text-white" : "bg-cream hover:bg-sun/40"}`}
            >
              <span className="text-2xl" aria-hidden>{LANG_INFO[l].flag}</span>
              <span className="text-left leading-tight">
                {LANG_INFO[l].name}
                <span className="block text-[10px] font-normal opacity-80">{LANG_INFO[l].native}</span>
              </span>
            </button>
          ))}
        </div>

        <ol className="mx-auto flex max-w-sm flex-col items-center gap-5 py-2">
          {order.map((p, i) => {
            const crowns = prog?.crowns[p.id] ?? 0;
            const learned = p.words.filter((w) => (prog?.words[w.id]?.s ?? 0) >= 1).length;
            const isNext = p.id === nextUp.id;
            return (
              <li key={p.id} className="relative flex flex-col items-center" style={{ transform: `translateX(${ZIGZAG[i % ZIGZAG.length]}px)` }}>
                {isNext && <span className="mb-1 animate-float rounded-xl bg-paper px-3 py-1 text-xs font-bold text-grape-ink shadow">START</span>}
                <button
                  type="button"
                  onClick={() => start(p)}
                  className={`grid size-20 place-items-center rounded-full text-4xl shadow-[0_6px_0_0_rgb(31_22_64/0.25)] transition hover:scale-105 active:translate-y-1 ${crowns >= 3 ? "bg-sun" : crowns > 0 ? "bg-leaf" : isNext ? "bg-grape" : "bg-cream"}`}
                  aria-label={`${p.title}: ${crowns} of 3 crowns, ${learned} of ${p.words.length} words learned. Start lesson`}
                >
                  {p.emoji}
                </button>
                <p className="mt-1 text-center font-display text-sm font-semibold">{p.title}</p>
                <p className="text-[11px] text-ink-soft">
                  {"👑".repeat(crowns)}
                  {"·".repeat(3 - crowns)} {learned}/{p.words.length} words
                </p>
                {recommended.has(p.id) && <span className="chip mt-1 bg-sky/15 text-[10px]">🔗 from your play</span>}
              </li>
            );
          })}
        </ol>
      </section>

      <aside className="space-y-4">
        <div className="card grid grid-cols-3 gap-2 p-4 text-center">
          <p><span className={`block text-2xl ${streakAlive ? "" : "grayscale"}`}>🔥</span><strong>{state.streak.count}</strong><span className="block text-[11px] text-ink-soft">day streak</span></p>
          <p><span className="block text-2xl">⭐</span><strong>{prog?.xp ?? 0}</strong><span className="block text-[11px] text-ink-soft">{LANG_INFO[lang].name} XP</span></p>
          <p><span className="block text-2xl">📚</span><strong>{learnedCount(prog)}</strong><span className="block text-[11px] text-ink-soft">words</span></p>
        </div>
        <div className="card space-y-3 p-4">
          <p className="font-display text-lg font-semibold">🔁 Keep words forever</p>
          <p className="text-sm text-ink-soft">Words come back after 1, 3, 7, 14 and 30 days — just before you&apos;d forget them.</p>
          <button type="button" onClick={() => start(null)} disabled={!prog} className="btn btn-sun w-full">
            {due > 0 ? `Practise ${due} word${due > 1 ? "s" : ""} due today` : "Practise my words"}
          </button>
        </div>
        <div className="card space-y-2 p-4">
          <p className="font-display text-lg font-semibold">💡 Fun fact</p>
          <p className="text-sm">{nextUp.fact}</p>
        </div>
      </aside>
    </div>
  );
}

/* ───────────────────────────── Lesson ───────────────────────────── */

function levenshtein(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

function soundsRight(heard: string, target: string) {
  const h = normalize(stripArticle(heard));
  const t = normalize(stripArticle(target));
  return h.includes(t) || levenshtein(h, t) <= 1 + Math.floor(t.length / 5);
}

const wordsOf = (ex: Exercise): Word[] => (ex.kind === "pairs" ? ex.words : ex.kind === "build" ? [] : [ex.word]);

function LessonRunner({ lang, pack, plan, young, onExit }: { lang: Lang; pack: Pack | null; plan: Exercise[]; young: boolean; onExit: (s: LanguageState | null) => void }) {
  const [queue, setQueue] = useState(plan);
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState<"answering" | "right" | "wrong">("answering");
  const [choice, setChoice] = useState<string | null>(null);
  const [built, setBuilt] = useState<number[]>([]);
  const [heard, setHeard] = useState<string | null>(null);
  const [hearts, setHearts] = useState(young ? Infinity : 3);
  const [results, setResults] = useState<{ wordId: string; ok: boolean }[]>([]);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [retried, setRetried] = useState<Set<number>>(new Set());
  const [done, setDone] = useState<null | { xp: number; state: LanguageState | null }>(null);
  const [saving, startSaving] = useTransition();
  const { notify } = useMastery();
  const progress = useProgress();
  const info = LANG_INFO[lang];
  const ex = queue[idx];
  const say = (text: string, slow = false) => speakIn(text, lang, slow);
  const dictation = useDictation((text) => {
    setHeard(text);
    // Speech recognition often mishears children, so a miss never costs a heart — just try again.
    if (ex?.kind === "speak" && soundsRight(text, ex.word[lang])) judge(true);
  }, info.voice);

  // Read the foreign word aloud as soon as it appears (never when hearing it would give the answer away).
  useEffect(() => {
    if (!ex) return;
    if (ex.kind === "build") {
      if (ex.fromAudio) speakIn(ex.phrase[lang], lang);
    } else if (ex.kind !== "pairs" && !(ex.kind === "choose" && ex.prompt === "en")) {
      speakIn(ex.word[lang], lang);
    }
  }, [idx, ex, lang]);

  function judge(ok: boolean) {
    if (!ex || status !== "answering") return;
    setStatus(ok ? "right" : "wrong");
    buzz(ok ? [20, 30, 50] : 90);
    const first = !retried.has(idx);
    if (first) setScore((s) => ({ right: s.right + (ok ? 1 : 0), total: s.total + 1 }));
    setResults((r) => [...r, ...wordsOf(ex).map((w) => ({ wordId: w.id, ok }))]);
    // Always hear the right answer, whether they got it or not.
    if (ex.kind === "build") say(ex.phrase[lang]);
    else if (ex.kind !== "pairs") say(ex.word[lang]);
    if (ok) return;
    setHearts((h) => h - 1);
    // Mistakes come back at the end of the lesson, Duolingo-style.
    if (first) {
      setQueue((q) => [...q, ex]);
      setRetried((s) => new Set(s).add(queue.length));
    }
  }

  function check() {
    if (!ex) return;
    if (ex.kind === "choose" || ex.kind === "listen") judge(choice === ex.answer);
    else if (ex.kind === "picture") judge(choice === ex.word.id);
    else if (ex.kind === "build") judge(normalize(built.map((i) => ex.bank[i]).join(" ")) === normalize(ex.answer.join(" ")));
  }

  function finish(finalResults = results, final = score) {
    startSaving(async () => {
      const res = await completeLanguageLesson({
        lang,
        packId: pack?.id ?? "practice",
        practice: !pack,
        correct: Math.min(final.right, final.total),
        total: Math.max(1, final.total),
        results: finalResults.slice(0, 80),
      });
      const xp = res.ok ? res.xp : 0;
      // Save the words, crowns and streak locally so /parents sees them
      // immediately — the lesson XP itself is awarded by notify below.
      if (res.ok) progress.setLanguages(res.state);
      setDone({ xp, state: res.ok ? res.state : null });
      if (res.ok && res.passed) notify(`${info.flag} Lesson complete!`, `${info.cheer} You practised ${new Set(finalResults.map((r) => r.wordId)).size} ${info.name} words.`, xp);
    });
  }

  function next() {
    setStatus("answering");
    setChoice(null);
    setBuilt([]);
    setHeard(null);
    if (hearts <= 0 || idx + 1 >= queue.length) finish();
    else setIdx(idx + 1);
  }

  if (done || saving) {
    const outOfHearts = hearts <= 0;
    const pct = score.total ? Math.round((score.right / score.total) * 100) : 100;
    const practised = [...new Set(results.map((r) => r.wordId))].map((id) => queue.flatMap(wordsOf).find((w) => w.id === id)).filter((w): w is Word => !!w);
    return (
      <div className="card mx-auto max-w-xl animate-pop space-y-4 p-6 text-center sm:p-8">
        <span className="text-7xl" aria-hidden>{outOfHearts ? "💔" : pct === 100 ? "🏆" : "🎉"}</span>
        <p className="font-display text-3xl font-bold">{outOfHearts ? "Bloop needs a rest!" : `${info.cheer} Lesson complete!`}</p>
        {saving ? (
          <p className="text-ink-soft">Saving your words…</p>
        ) : (
          <div className="flex justify-center gap-3">
            <span className="chip bg-sun">+{done?.xp ?? 0} XP</span>
            <span className="chip bg-leaf/20">🎯 {pct}%</span>
            {done?.state && <span className="chip bg-tangerine/20">🔥 {done.state.streak.count} day streak</span>}
          </div>
        )}
        {practised.length > 0 && (
          <ul className="grid gap-2 text-left sm:grid-cols-2">
            {practised.slice(0, 8).map((w) => (
              <li key={w.id}>
                <button type="button" onClick={() => say(w[lang])} className="flex w-full items-center gap-2 rounded-2xl bg-cream px-3 py-2 text-sm">
                  <span className="text-xl" aria-hidden>{w.e}</span>
                  <strong>{w[lang]}</strong>
                  {lang !== "en" && <span className="text-ink-soft">· {w.en}</span>}
                  <SpeakerIcon className="ml-auto size-5 shrink-0 text-sky" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <button type="button" disabled={saving} onClick={() => onExit(done?.state ?? null)} className="btn btn-sun w-full text-xl">
          Continue →
        </button>
      </div>
    );
  }

  if (!ex) return null;
  const progressBar = (idx / queue.length) * 100;
  const bloop: Record<Exercise["kind"], string> = {
    intro: "New word! Listen and say it with me 👂",
    choose: ex.kind === "choose" && ex.prompt === "en" ? `How do you say this in ${info.name}?` : "What does this mean?",
    listen: "What did I say? 👂",
    picture: ex.kind === "picture" && ex.audioOnly ? "Listen… tap the picture you hear!" : `Which one is “${ex.kind === "picture" ? ex.word[lang] : ""}”?`,
    pairs: "Match the pairs!",
    build: ex.kind === "build" && ex.fromAudio ? "Listen and build the sentence" : `Say it in ${info.name}!`,
    speak: "Your turn — say it out loud! 🎤",
  };
  const canCheck = (ex.kind === "choose" || ex.kind === "listen" || ex.kind === "picture") ? choice !== null : ex.kind === "build" ? built.length > 0 : false;

  return (
    <div className="card mx-auto max-w-2xl space-y-5 p-4 sm:p-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => onExit(null)} className="grid size-10 shrink-0 place-items-center rounded-full bg-cream text-lg" aria-label="Quit lesson">✕</button>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-ink/10" role="progressbar" aria-valuenow={Math.round(progressBar)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-leaf transition-all duration-500" style={{ width: `${progressBar}%` }} />
        </div>
        {Number.isFinite(hearts) && <span className="shrink-0 font-bold text-berry" aria-label={`${hearts} hearts left`}>❤️ {hearts}</span>}
      </div>

      <div className="flex items-start gap-3">
        <span className="text-4xl" aria-hidden>👾</span>
        <p className="rounded-2xl bg-grape/10 px-4 py-2 font-display text-lg font-semibold">{bloop[ex.kind]}</p>
      </div>

      <ExerciseView ex={ex} lang={lang} status={status} choice={choice} setChoice={setChoice} built={built} setBuilt={setBuilt} say={say} young={young} onPairsDone={() => judge(true)} />

      {ex.kind === "speak" && status === "answering" && (
        <div className="space-y-2 text-center">
          {dictation.supported ? (
            <button type="button" onClick={dictation.listening ? dictation.stop : dictation.start} className={`mx-auto grid size-20 place-items-center rounded-full text-4xl text-white shadow-lg ${dictation.listening ? "animate-pulse bg-berry" : "bg-grape"}`} aria-label={dictation.listening ? "Stop listening" : "Tap and speak"}>
              🎤
            </button>
          ) : (
            <button type="button" onClick={() => judge(true)} className="btn btn-sun">🗣️ I said it!</button>
          )}
          {heard && <p className="text-sm">I heard: “{heard}” — not quite! Tap 🔊 to hear it again, then try once more.</p>}
          <button type="button" onClick={next} className="text-sm font-semibold text-ink-soft underline">Can&apos;t talk right now — skip</button>
        </div>
      )}

      {status === "answering" ? (
        ex.kind === "intro" ? (
          <button type="button" onClick={next} className="btn btn-primary w-full text-xl">Got it →</button>
        ) : ex.kind === "speak" || ex.kind === "pairs" ? null : (
          <button type="button" onClick={check} disabled={!canCheck} className={`btn w-full text-xl ${canCheck ? "btn-sun" : "btn-ghost"}`}>Check</button>
        )
      ) : (
        <div className={`animate-pop space-y-3 rounded-3xl p-4 ${status === "right" ? "bg-leaf/15 text-leaf-ink" : "bg-berry/10 text-berry"}`} role="status">
          <p className="font-display text-2xl font-bold">{status === "right" ? `✅ ${info.cheer}` : `💡 ${info.almost}`}</p>
          <Answer ex={ex} lang={lang} wrong={status === "wrong"} />
          <button type="button" onClick={next} className={`btn w-full text-xl ${status === "right" ? "btn-sun kv-glow" : "btn-primary"}`}>Continue →</button>
        </div>
      )}
    </div>
  );
}

/** The answer with its speak buttons — shown after every check, right or wrong. */
function Answer({ ex, lang, wrong }: { ex: Exercise; lang: Lang; wrong: boolean }) {
  if (ex.kind === "pairs") return null;
  const text = ex.kind === "build" ? ex.phrase[lang] : ex.word[lang];
  const meaning = ex.kind === "build" ? `“${ex.phrase.en}”` : ex.word.en;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-ink">
      {ex.kind !== "build" && <span className="text-3xl" aria-hidden>{ex.word.e}</span>}
      <p className="min-w-0 flex-1">
        {wrong && <span className="block text-sm text-ink-soft">Correct answer:</span>}
        <strong className="font-display text-xl">{text}</strong>
        {lang !== "en" && <span className="text-ink-soft"> = {meaning}</span>}
      </p>
      <SpeakButtons text={text} lang={lang} small />
    </div>
  );
}

function SpeakButtons({ text, lang, big = false, small = false }: { text: string; lang: Lang; big?: boolean; small?: boolean }) {
  const size = big ? "xl" : small ? "sm" : "md";
  return (
    <span className="inline-flex shrink-0 items-center gap-2">
      <SpeakButton text={text} lang={lang} size={size} />
      <SpeakButton text={text} lang={lang} slow size={big ? "lg" : size} />
    </span>
  );
}

function ExerciseView({
  ex,
  lang,
  status,
  choice,
  setChoice,
  built,
  setBuilt,
  say,
  young,
  onPairsDone,
}: {
  ex: Exercise;
  lang: Lang;
  status: "answering" | "right" | "wrong";
  choice: string | null;
  setChoice: (v: string) => void;
  built: number[];
  setBuilt: (v: number[]) => void;
  say: (t: string, slow?: boolean) => void;
  young: boolean;
  onPairsDone: () => void;
}) {
  const locked = status !== "answering";
  // `spoken`: options written in the language being learned say themselves when tapped.
  const option = (value: string, label: ReactNode, key: string, spoken?: string) => (
    <button
      key={key}
      type="button"
      disabled={locked}
      onClick={() => {
        setChoice(value);
        if (spoken) say(spoken);
      }}
      aria-pressed={choice === value}
      className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-3 py-3 font-display text-lg font-semibold transition ${choice === value ? "border-sky bg-sky/15" : "border-ink/10 bg-paper hover:bg-cream"}`}
    >
      {label}
      {spoken && <SpeakerIcon className="size-4 shrink-0 text-sky" />}
    </button>
  );

  switch (ex.kind) {
    case "intro":
      return (
        <div className="space-y-3 rounded-3xl bg-cream p-6 text-center">
          <span className="text-7xl" aria-hidden>{ex.word.e}</span>
          <p className="font-display text-4xl font-bold text-grape-ink">{ex.word[lang]}</p>
          {lang !== "en" && <p className="text-lg text-ink-soft">= {ex.word.en}</p>}
          <SpeakButtons text={ex.word[lang]} lang={lang} big={young} />
        </div>
      );
    case "choose":
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-3 rounded-3xl bg-cream p-5">
            <span className="text-5xl" aria-hidden>{ex.word.e}</span>
            <p className="font-display text-3xl font-bold">{ex.prompt === "en" ? ex.word.en : ex.word[lang]}</p>
            {ex.prompt === "target" && <SpeakButtons text={ex.word[lang]} lang={lang} />}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">{ex.options.map((o) => option(o, o, o, ex.prompt === "en" ? o : undefined))}</div>
        </div>
      );
    case "listen":
      return (
        <div className="space-y-4">
          <div className="flex justify-center">
            <SpeakButtons text={ex.word[lang]} lang={lang} big />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">{ex.options.map((o) => option(o, o, o, o))}</div>
        </div>
      );
    case "picture":
      return (
        <div className="space-y-4">
          {ex.audioOnly ? (
            <div className="flex justify-center">
              <SpeakButtons text={ex.word[lang]} lang={lang} big />
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <p className="font-display text-3xl font-bold text-grape-ink">{ex.word[lang]}</p>
              <SpeakButtons text={ex.word[lang]} lang={lang} />
            </div>
          )}
          <div className={`grid gap-3 ${ex.options.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
            {ex.options.map((w) =>
              option(
                w.id,
                <span className="flex flex-col items-center gap-1">
                  <span className="text-5xl" aria-hidden>{w.e}</span>
                  {!young && locked && <span className="text-sm">{w[lang]}</span>}
                </span>,
                w.id,
              ),
            )}
          </div>
        </div>
      );
    case "pairs":
      return <Pairs words={ex.words} lang={lang} say={say} onDone={onPairsDone} />;
    case "build": {
      const used = new Set(built);
      return (
        <div className="space-y-4">
          {ex.fromAudio ? (
            <div className="flex justify-center">
              <SpeakButtons text={ex.phrase[lang]} lang={lang} big />
            </div>
          ) : (
            <p className="rounded-3xl bg-cream p-4 text-center font-display text-2xl font-semibold">“{ex.phrase.en}”</p>
          )}
          <div className="flex min-h-16 flex-wrap items-center gap-2 border-b-2 border-ink/15 pb-3" aria-label="Your sentence">
            {built.map((i, k) => (
              <button key={`${i}-${k}`} type="button" disabled={locked} onClick={() => setBuilt(built.filter((_, j) => j !== k))} className="animate-pop rounded-xl border-2 border-ink/15 bg-paper px-3 py-2 font-semibold shadow-sm">
                {ex.bank[i]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2" aria-label="Word bank">
            {ex.bank.map((t, i) => (
              <button
                key={`${t}-${i}`}
                type="button"
                disabled={locked || used.has(i)}
                onClick={() => {
                  setBuilt([...built, i]);
                  say(t);
                }}
                className={`rounded-xl border-2 px-3 py-2 font-semibold transition ${used.has(i) ? "border-dashed border-ink/15 text-transparent" : "border-ink/15 bg-cream shadow-sm hover:bg-sun/30"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <p className="flex items-center justify-center gap-1.5 text-xs font-semibold text-ink-soft">
            <SpeakerIcon className="size-4 text-sky" /> Tap a word to hear it
          </p>
        </div>
      );
    }
    case "speak":
      return (
        <div className="space-y-3 rounded-3xl bg-cream p-6 text-center">
          <span className="text-6xl" aria-hidden>{ex.word.e}</span>
          <p className="font-display text-4xl font-bold text-grape-ink">{ex.word[lang]}</p>
          <SpeakButtons text={ex.word[lang]} lang={lang} />
        </div>
      );
  }
}

function Pairs({ words, lang, say, onDone }: { words: Word[]; lang: Lang; say: (t: string, slow?: boolean) => void; onDone: () => void }) {
  const [left] = useState(() => shuffle(words));
  const [right] = useState(() => shuffle(words));
  const [pickL, setPickL] = useState<string | null>(null);
  const [pickR, setPickR] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState(false);
  const english = lang === "en";

  function tryMatch(l: string | null, r: string | null) {
    if (!l || !r) return;
    if (l === r) {
      const next = new Set(matched).add(l);
      setMatched(next);
      buzz(15);
      const w = words.find((x) => x.id === l);
      if (w) say(w[lang]);
      if (next.size === words.length) window.setTimeout(onDone, 350);
    } else {
      setWrong(true);
      buzz(60);
      window.setTimeout(() => setWrong(false), 450);
    }
    setPickL(null);
    setPickR(null);
  }

  const cell = (w: Word, side: "l" | "r") => {
    const done = matched.has(w.id);
    const picked = side === "l" ? pickL === w.id : pickR === w.id;
    return (
      <button
        key={`${side}-${w.id}`}
        type="button"
        disabled={done}
        onClick={() => {
          if (side === "l") {
            setPickL(w.id);
            tryMatch(w.id, pickR);
          } else {
            setPickR(w.id);
            say(w[lang]);
            tryMatch(pickL, w.id);
          }
        }}
        className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-3 py-3 font-display text-lg font-semibold transition ${done ? "border-leaf/40 bg-leaf/10 text-leaf-ink opacity-60" : picked ? (wrong ? "animate-shake border-berry bg-berry/10" : "border-sky bg-sky/15") : "border-ink/10 bg-paper hover:bg-cream"}`}
      >
        {side === "l" ? (english ? <span className="text-3xl">{w.e}</span> : w.en) : w[lang]}
        {side === "r" && <SpeakerIcon className="size-4 shrink-0 text-sky" />}
      </button>
    );
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="grid gap-2">{left.map((w) => cell(w, "l"))}</div>
      <div className="grid gap-2">{right.map((w) => cell(w, "r"))}</div>
    </div>
  );
}
