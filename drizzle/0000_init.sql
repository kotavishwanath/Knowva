CREATE TYPE "public"."age_tier" AS ENUM('sprouts', 'explorers', 'builders', 'masters');--> statement-breakpoint
CREATE TYPE "public"."asset_kind" AS ENUM('glb_model', 'tts_clip', 'snap_upload');--> statement-breakpoint
CREATE TYPE "public"."region" AS ENUM('UK', 'US', 'AU', 'IN');--> statement-breakpoint
CREATE TABLE "assets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "asset_kind" NOT NULL,
	"key" text NOT NULL,
	"url" text NOT NULL,
	"content_type" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assets_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "daily_reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"concept_id" text NOT NULL,
	"due_on" date NOT NULL,
	"completed_at" timestamp with time zone,
	"correct" boolean
);
--> statement-breakpoint
CREATE TABLE "discoveries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"recipe_id" text NOT NULL,
	"discovered_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "learners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nickname" text NOT NULL,
	"age" smallint NOT NULL,
	"tier" "age_tier" NOT NULL,
	"region" "region" NOT NULL,
	"xp" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mastery" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"concept_id" text NOT NULL,
	"level" smallint DEFAULT 1 NOT NULL,
	"review_stage" smallint DEFAULT 0 NOT NULL,
	"discovered_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_reviewed_at" timestamp with time zone,
	"next_review_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "snaps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"image_url" text,
	"breakdown" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "teach_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"concept_id" text NOT NULL,
	"score" smallint NOT NULL,
	"feedback" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "daily_reviews" ADD CONSTRAINT "daily_reviews_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discoveries" ADD CONSTRAINT "discoveries_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mastery" ADD CONSTRAINT "mastery_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "snaps" ADD CONSTRAINT "snaps_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teach_sessions" ADD CONSTRAINT "teach_sessions_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "daily_reviews_unique_idx" ON "daily_reviews" USING btree ("learner_id","concept_id","due_on");--> statement-breakpoint
CREATE INDEX "daily_reviews_learner_due_idx" ON "daily_reviews" USING btree ("learner_id","due_on");--> statement-breakpoint
CREATE UNIQUE INDEX "discoveries_learner_recipe_idx" ON "discoveries" USING btree ("learner_id","recipe_id");--> statement-breakpoint
CREATE UNIQUE INDEX "mastery_learner_concept_idx" ON "mastery" USING btree ("learner_id","concept_id");--> statement-breakpoint
CREATE INDEX "mastery_next_review_idx" ON "mastery" USING btree ("next_review_at");--> statement-breakpoint
CREATE INDEX "snaps_learner_idx" ON "snaps" USING btree ("learner_id","created_at");