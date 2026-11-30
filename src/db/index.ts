import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;

/**
 * Neon's HTTP driver: one fetch per query, no TCP pool — ideal for Vercel Functions.
 * `null` when no database is configured so the app still runs in local demo mode.
 */
export const db = url ? drizzle({ client: neon(url), schema }) : null;

export type Database = NonNullable<typeof db>;
export { schema };
