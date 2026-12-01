# Knowva
**Play With How the World Works.** Turning everyday life into an interactive Maths, Physics &amp; Chemistry playground for ages 2–16 no rote memorization, no expensive tuition.

## Stack (Vercel-native)

| Concern | Choice | Where |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, Cache Components), React 19, TypeScript strict | `src/app` |
| Mutations | Server Actions | `src/app/actions/*.ts` |
| Streaming AI | Route Handlers + Vercel AI SDK (`streamText` → `useChat`) | `src/app/api/nova`, `src/app/api/teach` |
| Database | Vercel Postgres (Neon) + Drizzle ORM | `src/db/schema.ts`, `drizzle/` |
| Cache / rate limits / leaderboard | Vercel KV (Upstash Redis) | `src/lib/kv.ts` |
| Files | Vercel Blob (.glb molecules, TTS clips, Snap & Ask photos) | `src/app/actions/narration.ts`, `src/app/actions/snap.ts`, `src/app/api/admin/models` |
| Background jobs | Vercel Cron → spaced-repetition reviews | `vercel.json`, `src/app/api/cron/review` |
| Observability | `@vercel/analytics`, `@vercel/speed-insights` | `src/app/layout.tsx` |

## Getting started

```bash
nvm use            # Node 22 (see .nvmrc)
npm install
cp .env.example .env.local   # every key is optional locally
npm run dev
```

Without any keys the app runs in **demo mode**: Nova uses scripted Socratic hints, narration uses the browser's voice, rate limits are in-memory, and progress (XP, mastered concepts, reviews, discoveries) is saved to `.knowva/progress.json` on this machine (set `KNOWVA_DATA_DIR` to change the folder). Add `DATABASE_URL` for real multi-device persistence.

### AI (Nova chat, Snap & Ask photo analysis, Bloop)

Add a free `GROQ_API_KEY` from [console.groq.com/keys](https://console.groq.com/keys) to `.env.local` and restart `npm run dev` — Snap & Ask then identifies photos and answers questions. Optionally add `OPENAI_API_KEY` as a backup: providers are tried in order (Groq → OpenAI → Gemini) and a busy or failing one hands over to the next. In Groq's *Data Controls*, turn on **Zero Data Retention** — children's photos then aren't kept. Note the Gemini API terms don't allow apps used by under-18s.

### Database

```bash
npm run db:migrate   # apply drizzle/ migrations (needs DATABASE_URL)
npm run db:generate  # after editing src/db/schema.ts
```

### Uploading 3-D molecule models

```bash
curl -X POST -H "Authorization: Bearer $ADMIN_TOKEN" \
  -F recipeId=nacl -F file=@nacl.glb https://<your-app>/api/admin/models
```

## Scripts

`npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` · `npm run db:studio`
