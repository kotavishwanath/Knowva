import "server-only";
import { createUIMessageStream, createUIMessageStreamResponse, type UIMessage } from "ai";
import { z } from "zod";
import { AGE_TIERS } from "./tiers";

const MAX_MESSAGES = 12;
const MAX_TEXT = 1200;

const partSchema = z.looseObject({ type: z.string() });
const messageSchema = z.object({
  id: z.string().max(100),
  role: z.enum(["user", "assistant"]),
  parts: z.array(partSchema).max(50),
});

export const chatBodySchema = z.object({
  messages: z.array(messageSchema).min(1).max(60),
  conceptId: z.string().max(64).optional(),
  context: z.string().max(600).optional(),
  tier: z.enum(AGE_TIERS).optional(),
});

/** Keeps only recent text parts so prompts stay small and nothing unexpected reaches the model. */
export function sanitizeMessages(messages: z.infer<typeof messageSchema>[]): UIMessage[] | null {
  const recent = messages.slice(-MAX_MESSAGES);
  const out: UIMessage[] = [];
  for (const m of recent) {
    const texts = m.parts
      .filter((p): p is { type: "text"; text: string } => p.type === "text" && typeof p.text === "string")
      .map((p) => p.text);
    if (texts.some((t) => t.length > MAX_TEXT)) return null;
    const text = texts.join("\n").trim();
    if (text) out.push({ id: m.id, role: m.role, parts: [{ type: "text", text }] });
  }
  return out.length > 0 && out[out.length - 1].role === "user" ? out : null;
}

export function lastUserText(messages: UIMessage[]): string {
  const last = [...messages].reverse().find((m) => m.role === "user");
  return last?.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ") ?? "";
}

/** Streams a fixed reply using the same protocol as `useChat` expects (offline mode). */
export function scriptedReply(text: string): Response {
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      const id = "scripted";
      writer.write({ type: "text-start", id });
      for (const word of text.split(/(\s+)/)) writer.write({ type: "text-delta", id, delta: word });
      writer.write({ type: "text-end", id });
    },
  });
  return createUIMessageStreamResponse({ stream });
}

export function jsonError(status: number, error: string): Response {
  return Response.json({ error }, { status });
}
