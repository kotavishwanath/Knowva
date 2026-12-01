import { PACKS, tiles, type Lang, type LanguageState, type Pack, type Phrase, type Word } from "./languages";

export type Exercise =
  | { kind: "intro"; word: Word }
  | { kind: "choose"; word: Word; prompt: "en" | "target"; options: string[]; answer: string }
  | { kind: "listen"; word: Word; options: string[]; answer: string }
  | { kind: "picture"; word: Word; options: Word[]; audioOnly: boolean }
  | { kind: "pairs"; words: Word[] }
  | { kind: "build"; phrase: Phrase; bank: string[]; answer: string[]; fromAudio: boolean }
  | { kind: "speak"; word: Word };

export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Words that are due for review today (or weakest first if nothing is due). */
export function dueWords(state: LanguageState, lang: Lang, today: string): Word[] {
  const prog = state.langs[lang];
  if (!prog) return [];
  const all = PACKS.flatMap((p) => p.words).filter((w) => prog.words[w.id]);
  return all.filter((w) => prog.words[w.id].due <= today);
}

interface Options {
  pack: Pack | null;
  lang: Lang;
  state: LanguageState;
  today: string;
  /** Pre-readers: pictures and listening only. */
  young: boolean;
  canListen: boolean;
  canSpeak: boolean;
}

/**
 * Builds a Duolingo-style lesson: new-word cards, then a mix of choose / listen / picture / pairs /
 * build-the-sentence / speak exercises. Call from an event handler (it uses Math.random).
 */
export function buildLesson({ pack, lang, state, today, young, canListen, canSpeak }: Options): Exercise[] {
  const prog = state.langs[lang];
  const strength = (w: Word) => prog?.words[w.id]?.s ?? 0;
  const seen = (w: Word) => (prog?.words[w.id]?.seen ?? 0) > 0;
  const english = lang === "en";
  const text = (w: Word) => w[lang];

  let words: Word[];
  let pool: Word[];
  if (pack) {
    pool = [...pack.words];
    // Weakest words first, so every lesson pushes the child forward.
    words = shuffle(pool)
      .sort((a, b) => strength(a) - strength(b))
      .slice(0, young ? 4 : 5);
  } else {
    pool = PACKS.flatMap((p) => p.words);
    const due = dueWords(state, lang, today);
    const practised = pool.filter((w) => prog?.words[w.id]).sort((a, b) => strength(a) - strength(b));
    words = shuffle(due.length ? due : practised).slice(0, young ? 4 : 6);
    if (words.length === 0) words = shuffle(PACKS[0].words).slice(0, 4);
  }

  const pictureable = (w: Word) => !w.abstract && pool.filter((x) => !x.abstract && x.e !== w.e).length >= 2;
  const choices = (w: Word, key: (x: Word) => string, n = young ? 2 : 3) => {
    const picked: string[] = [];
    for (const o of shuffle(pool)) {
      const k = key(o);
      if (o.id !== w.id && k !== key(w) && !picked.includes(k)) picked.push(k);
      if (picked.length >= n) break;
    }
    return shuffle([key(w), ...picked]);
  };
  const pictureOptions = (w: Word) => {
    const picked: Word[] = [];
    for (const x of shuffle(pool)) {
      if (!x.abstract && x.id !== w.id && x.e !== w.e && !picked.some((p) => p.e === x.e)) picked.push(x);
      if (picked.length >= (young ? 2 : 3)) break;
    }
    return shuffle([w, ...picked]);
  };

  const out: Exercise[] = [];
  if (pack) for (const w of words) if (!seen(w)) out.push({ kind: "intro", word: w });

  words.forEach((w, i) => {
    if (young) {
      // Pre-readers: hear the word, tap the picture (or see it written if there's no picture).
      if (pictureable(w)) out.push({ kind: "picture", word: w, options: pictureOptions(w), audioOnly: canListen });
      else if (canListen) out.push({ kind: "listen", word: w, options: choices(w, text), answer: text(w) });
      return;
    }
    const kinds: ("picture" | "listen" | "to-target" | "to-english")[] = [];
    if (pictureable(w)) kinds.push("picture");
    if (canListen) kinds.push("listen");
    if (!english) kinds.push("to-target", "to-english");
    const kind = kinds[(i + Math.floor(Math.random() * kinds.length)) % kinds.length] ?? "picture";
    if (kind === "picture") out.push({ kind: "picture", word: w, options: pictureOptions(w), audioOnly: false });
    else if (kind === "listen") out.push({ kind: "listen", word: w, options: choices(w, text), answer: text(w) });
    else if (kind === "to-target") out.push({ kind: "choose", word: w, prompt: "en", options: choices(w, text), answer: text(w) });
    else out.push({ kind: "choose", word: w, prompt: "target", options: choices(w, (x) => x.en), answer: w.en });
  });

  if (!young) {
    const pairWords: Word[] = [];
    for (const w of shuffle(pool)) {
      const clash = pairWords.some((p) => p[lang] === w[lang] || p.en === w.en || (english && p.e === w.e));
      if (!clash && (!english || !w.abstract)) pairWords.push(w);
      if (pairWords.length === 4) break;
    }
    if (pairWords.length >= 3) out.splice(Math.min(out.length, Math.ceil(out.length / 2) + 1), 0, { kind: "pairs", words: pairWords });

    const phrases = pack?.phrases ?? PACKS.flatMap((p) => p.phrases);
    if (phrases.length) {
      const phrase = shuffle(phrases)[0];
      const answer = tiles(phrase[lang]);
      const extra = shuffle(PACKS.flatMap((p) => p.phrases).flatMap((p) => tiles(p[lang])))
        .filter((t) => !answer.includes(t))
        .filter((t, i, a) => a.indexOf(t) === i)
        .slice(0, 3);
      out.push({ kind: "build", phrase, bank: shuffle([...answer, ...extra]), answer, fromAudio: english });
    }
  }

  if (canSpeak) out.push({ kind: "speak", word: words.find((w) => !w.abstract) ?? words[0] });
  return out;
}
