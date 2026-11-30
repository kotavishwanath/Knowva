import type { Demo } from "./demo-kit";
import { MATHS_DEMOS } from "./demos-maths";
import { SCIENCE_DEMOS } from "./demos-science";

const DEMOS: Record<string, () => Demo> = { ...MATHS_DEMOS, ...SCIENCE_DEMOS };

/** The real-life “see it for real” demo for a trick, if one exists. */
export function demoFor(trickId: string): Demo | null {
  return DEMOS[trickId]?.() ?? null;
}

export const hasDemo = (trickId: string) => trickId in DEMOS;

/**
 * How much to slow a demo down so each spoken caption can finish before the next one starts.
 * Returns a factor ≥ 1 (capped so demos never drag).
 */
export function voicePace(demo: Demo): number {
  let pace = 1;
  demo.captions.forEach(([t, text], i) => {
    const next = demo.captions[i + 1]?.[0] ?? demo.dur;
    const gap = Math.max(next - t, 0.5);
    const needed = text.split(/\s+/).filter(Boolean).length * 0.4 + 0.4;
    pace = Math.max(pace, needed / gap);
  });
  return Math.min(pace, 2);
}
