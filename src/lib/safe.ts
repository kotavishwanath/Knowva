import "server-only";

/** Render-path guard: a misconfigured or unmigrated DB/KV should never crash a page. */
export async function safe<T>(promise: Promise<T>, fallback: T, label = "safe"): Promise<T> {
  try {
    return await promise;
  } catch (err) {
    console.error(`[${label}]`, err);
    return fallback;
  }
}
