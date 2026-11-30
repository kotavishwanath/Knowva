import { convertToModelMessages, createUIMessageStreamResponse, streamText, toUIMessageStream } from "ai";
import { getNovaModel, novaSystemPrompt } from "@/lib/ai";
import { chatBodySchema, jsonError, sanitizeMessages, scriptedReply } from "@/lib/chat";
import { getConcept } from "@/lib/curriculum";
import { rateLimit } from "@/lib/kv";
import { getProfile } from "@/lib/session";

const GENERIC_HINTS = [
  "Ooh, good question! What do you notice when you change just one thing?",
  "What did you expect to happen? Was it different from what you saw?",
  "Can you think of something at home or in the playground that works the same way?",
];

/** Nova: streaming Socratic companion consumed by `useChat`. */
export async function POST(req: Request) {
  const profile = await getProfile();
  if (!profile) return jsonError(401, "Start your adventure first!");

  const limit = await rateLimit(`nova:${profile.id}`, { limit: 20, windowSec: 60 });
  if (!limit.ok) return jsonError(429, "Nova needs a quick breather — try again in a minute.");

  const body = chatBodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return jsonError(400, "Nova didn't understand that message.");
  const messages = sanitizeMessages(body.data.messages);
  if (!messages) return jsonError(400, "That message is a bit too long for Nova.");

  const concept = body.data.conceptId ? getConcept(body.data.conceptId) : undefined;
  const tier = body.data.tier ?? profile.tier;
  const model = getNovaModel();

  if (!model) {
    const hints = concept?.hints ?? GENERIC_HINTS;
    const turn = messages.filter((m) => m.role === "user").length - 1;
    return scriptedReply(hints[turn % hints.length]);
  }

  const result = streamText({
    model,
    system: novaSystemPrompt(tier, concept, body.data.context ?? ""),
    messages: await convertToModelMessages(messages),
    maxOutputTokens: 350,
    temperature: 0.7,
    abortSignal: req.signal,
  });

  return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) });
}
