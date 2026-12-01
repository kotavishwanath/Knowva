import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireProfile } from "@/lib/session";
import { getTodaysReviews, listMastery } from "@/lib/progress";
import { safe } from "@/lib/safe";
import { CONCEPTS, getConcept, type Concept } from "@/lib/curriculum";
import { dayNumber, hashString } from "@/lib/spaced-repetition";
import { ReviewGame, type ReviewCard } from "@/components/retention/ReviewGame";

export const metadata: Metadata = { title: "Daily 60" };

export default function ReviewPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-4xl font-bold">⏰ Daily 60</h1>
        <p className="text-ink-soft">
          Sixty seconds. Things you discovered 3, 14 and 30 days ago come back as quick puzzles — so you never forget them.
        </p>
      </header>
      <Suspense fallback={<div className="kv-skeleton"><div className="h-80 animate-pulse rounded-3xl bg-ink/10" /></div>}>
        <Review />
      </Suspense>
    </div>
  );
}

function pickQuestion(concept: Concept, day: number): ReviewCard {
  const seed = day + hashString(concept.id);
  const q = concept.review[seed % concept.review.length];
  // Rotate the options daily so the right answer isn't always in the same spot.
  const n = q.options.length;
  const shift = seed % n;
  const options = q.options.map((_, i) => q.options[(i + shift) % n]);
  const answer = (q.answer - shift + n) % n;
  return { conceptId: concept.id, title: concept.title, q: q.q, options, answer, why: q.why };
}

async function Review() {
  const profile = await requireProfile();
  await connection();
  const [due, mastery] = await Promise.all([safe(getTodaysReviews(profile.id), [], "reviews"), safe(listMastery(profile.id), [], "mastery")]);
  const day = dayNumber();

  const dueConcepts = due.map((d) => getConcept(d.conceptId)).filter((c): c is Concept => !!c);
  const practice = dueConcepts.length === 0;
  // Practice rounds favour things you've already discovered, then fill up with concepts for your lens — rotating daily.
  const discovered = mastery.map((m) => getConcept(m.conceptId)).filter((c): c is Concept => !!c);
  const forLens = (CONCEPTS as readonly Concept[]).filter((c) => c.tiers.includes(profile.tier) && !discovered.includes(c));
  const source = discovered.length >= 4 ? discovered : [...discovered, ...forLens];
  const offset = source.length ? day % source.length : 0;
  const concepts = practice ? [...source.slice(offset), ...source.slice(0, offset)].slice(0, 4) : dueConcepts.slice(0, 8);

  return (
    <>
      {practice && (
        <p className="rounded-2xl bg-sun/25 p-4 text-sm">
          🎉 Nothing due today! Here&apos;s a practice round. Discover more in the{" "}
          <Link href="/play" className="font-bold underline">worlds</Link> and they&apos;ll come back here on their review days.
        </p>
      )}
      <ReviewGame key={`${practice}:${concepts.map((c) => c.id).join(",")}`} cards={concepts.map((c) => pickQuestion(c, day))} tier={profile.tier} practice={practice} />
    </>
  );
}
