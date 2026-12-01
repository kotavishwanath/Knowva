import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
// Relative imports keep drizzle-kit happy (it doesn't resolve tsconfig path aliases).
import { AGE_TIERS } from "../lib/tiers";
import { REGIONS } from "../lib/regions";
import type { LanguageState } from "../lib/languages";

export const ageTierEnum = pgEnum("age_tier", AGE_TIERS);
export const regionEnum = pgEnum("region", REGIONS);
export const assetKindEnum = pgEnum("asset_kind", ["glb_model", "tts_clip", "snap_upload"]);

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

/** A child profile. Nicknames are generated from safe word lists — never real names. */
export const learners = pgTable("learners", {
  id: uuid("id").primaryKey().defaultRandom(),
  nickname: text("nickname").notNull(),
  age: smallint("age").notNull(),
  tier: ageTierEnum("tier").notNull(),
  region: regionEnum("region").notNull(),
  xp: integer("xp").notNull().default(0),
  /** Language Quest: learning language, streak and per-word spaced-repetition progress. */
  languageProgress: jsonb("language_progress").$type<LanguageState>(),
  createdAt: createdAt(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * One row per (learner, concept). Spaced repetition: reviewStage 0→1→2→3 maps to
 * reviews after 3, 14 and 30 days; stage 3 = locked in for life.
 */
export const mastery = pgTable(
  "mastery",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learners.id, { onDelete: "cascade" }),
    conceptId: text("concept_id").notNull(),
    /** 1 = discovered through play, 2 = successfully taught to the AI pet */
    level: smallint("level").notNull().default(1),
    reviewStage: smallint("review_stage").notNull().default(0),
    discoveredAt: timestamp("discovered_at", { withTimezone: true }).notNull().defaultNow(),
    lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
    nextReviewAt: timestamp("next_review_at", { withTimezone: true }).notNull(),
  },
  (t) => [
    uniqueIndex("mastery_learner_concept_idx").on(t.learnerId, t.conceptId),
    index("mastery_next_review_idx").on(t.nextReviewAt),
  ],
);

/** Materialised each morning by the Vercel Cron job. */
export const dailyReviews = pgTable(
  "daily_reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learners.id, { onDelete: "cascade" }),
    conceptId: text("concept_id").notNull(),
    dueOn: date("due_on", { mode: "string" }).notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    correct: boolean("correct"),
  },
  (t) => [
    uniqueIndex("daily_reviews_unique_idx").on(t.learnerId, t.conceptId, t.dueOn),
    index("daily_reviews_learner_due_idx").on(t.learnerId, t.dueOn),
  ],
);

/** Compounds a learner has crafted in the Alchemy Reactor. */
export const discoveries = pgTable(
  "discoveries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learners.id, { onDelete: "cascade" }),
    recipeId: text("recipe_id").notNull(),
    discoveredAt: timestamp("discovered_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("discoveries_learner_recipe_idx").on(t.learnerId, t.recipeId)],
);

export interface SnapBreakdown {
  object: string;
  emoji: string;
  maths: string;
  physics: string;
  chemistry: string;
  tryThis: string;
  // Deeper AI analysis (older snaps and the built-in examples may not have these).
  question?: string;
  answer?: string;
  alsoCouldBe?: string;
  summary?: string;
  howItWorks?: string[];
  numbers?: { label: string; value: string }[];
  safety?: string;
  funFact?: string;
  questions?: string[];
}

/** “Snap & Ask” scans of real-world objects. */
export const snaps = pgTable(
  "snaps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learners.id, { onDelete: "cascade" }),
    imageUrl: text("image_url"),
    breakdown: jsonb("breakdown").$type<SnapBreakdown>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("snaps_learner_idx").on(t.learnerId, t.createdAt)],
);

/** Feynman “Teach your AI pet” sessions. */
export const teachSessions = pgTable("teach_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  learnerId: uuid("learner_id")
    .notNull()
    .references(() => learners.id, { onDelete: "cascade" }),
  conceptId: text("concept_id").notNull(),
  score: smallint("score").notNull(),
  feedback: text("feedback").notNull(),
  createdAt: createdAt(),
});

/** Registry of files stored in Vercel Blob (.glb molecules, TTS clips, uploads). */
export const assets = pgTable("assets", {
  id: uuid("id").primaryKey().defaultRandom(),
  kind: assetKindEnum("kind").notNull(),
  key: text("key").notNull().unique(),
  url: text("url").notNull(),
  contentType: text("content_type").notNull(),
  createdAt: createdAt(),
});

export type Learner = typeof learners.$inferSelect;
export type MasteryRow = typeof mastery.$inferSelect;
