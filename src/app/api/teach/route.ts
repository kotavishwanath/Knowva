import { convertToModelMessages, createUIMessageStreamResponse, streamText, toUIMessageStream } from "ai";
import { getNovaModel, petSystemPrompt } from "@/lib/ai";
import { chatBodySchema, jsonError, lastUserText, sanitizeMessages, scriptedReply } from "@/lib/chat";
import { getConcept } from "@/lib/curriculum";
import { rateLimit } from "@/lib/kv";
import { getProfile } from "@/lib/session";

const PET_QUESTIONS = [
  "Ooh! But WHY does that happen? On my planet things just float. 🛸",
  "Hmm, can you show me with something from your kitchen or playground?",
  "What would happen if we changed just one thing? Would it still work?",
  "Wait wait — is it ALWAYS like that, or only sometimes?",
  "Ohhh! I think I'm getting it… can you say it again in one super-simple sentence?",
];

/** Bloop the confused alien pet — Feynman “teach to learn” mode. */
export async function POST(req: Request) {
  const profile = await getProfile();
  if (!profile) return jsonError(401, "Start your adventure first!");

  const limit = await rateLimit(`teach:${profile.id}`, { limit: 20, windowSec: 60 });
  if (!limit.ok) return jsonError(429, "Bloop is out of breath — try again in a minute.");

  const body = chatBodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return jsonError(400, "Bloop didn't understand that.");
  const concept = body.data.conceptId ? getConcept(body.data.conceptId) : undefined;
  if (!concept) return jsonError(400, "Pick a topic to teach Bloop first.");
  const messages = sanitizeMessages(body.data.messages);
  if (!messages) return jsonError(400, "That message is a bit too long for Bloop.");

  const model = getNovaModel();
  if (!model) {
    const turn = messages.filter((m) => m.role === "user").length - 1;
    const echo = lastUserText(messages).split(/\s+/).slice(0, 6).join(" ");
    return scriptedReply(`“${echo}…” 🤔 ${PET_QUESTIONS[turn % PET_QUESTIONS.length]}`);
  }

  const result = streamText({
    model,
    system: petSystemPrompt(body.data.tier ?? profile.tier, concept),
    messages: await convertToModelMessages(messages),
    maxOutputTokens: 250,
    temperature: 0.8,
    abortSignal: req.signal,
  });

  return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) });
}
