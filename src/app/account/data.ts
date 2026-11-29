import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { and, count, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { account, message, savedItem, watchProgress } from "@/db/schema";
import type { ArticleSummary } from "@/lib/article-types";
import { getArticles, summarise } from "@/lib/articles";
import { getSession } from "@/lib/session";
import { getCatalogue } from "@/lib/watch";
import type { Message } from "@/lib/watch-types";

/**
 * What /account shows, read for the signed-in person. Each is wrapped in React `cache`, so the
 * layout and the page can both ask within one request without asking the database twice.
 */

/** The signed-in person, for the parts of a tab (each checks for itself). Null when signed out. */
export async function signedInUser() {
  await connection();
  return (await getSession())?.user ?? null;
}

/** Watched less than this, it hasn't really been started; past this share of it, it's finished. */
const STARTED = 30;
const NEARLY_DONE = 0.95;

/** How many things they've saved and prayer requests they've sent, for the tabs. Quick: no catalogue. */
export const getCounts = cache(async (userId: string) => {
  const [[saved], [prayer]] = await Promise.all([
    db.select({ n: count() }).from(savedItem).where(eq(savedItem.userId, userId)),
    db
      .select({ n: count(), prayed: sql<number>`count(*) filter (where ${message.status} = 'done')`.mapWith(Number) })
      .from(message)
      .where(and(eq(message.userId, userId), eq(message.kind, "prayer"))),
  ]);
  return { saved: saved?.n ?? 0, prayer: prayer?.n ?? 0, prayed: prayer?.prayed ?? 0 };
});

export type Watching = { message: Message; seconds: number; length?: number };

/** Messages started but not finished, most recently watched first. */
export const getWatching = cache(async (userId: string): Promise<Watching[]> => {
  const [rows, catalogue] = await Promise.all([
    db
      .select({ slug: watchProgress.slug, seconds: watchProgress.seconds, duration: watchProgress.duration })
      .from(watchProgress)
      .where(eq(watchProgress.userId, userId))
      .orderBy(desc(watchProgress.updatedAt))
      .limit(24),
    getCatalogue(),
  ]);
  const bySlug = new Map(catalogue.messages.map((m) => [m.slug, m]));
  return rows.flatMap((row) => {
    const item = bySlug.get(row.slug);
    const length = row.duration ?? item?.seconds;
    if (!item || row.seconds < STARTED || (length && row.seconds / length >= NEARLY_DONE)) return [];
    return [{ message: item, seconds: row.seconds, length }];
  });
});

export type SavedEntry =
  | { kind: "message"; slug: string; savedAt: Date; message: Message }
  | { kind: "article"; slug: string; savedAt: Date; article: ArticleSummary };

/** Everything saved, newest first, that still exists on the site. */
export const getSaved = cache(async (userId: string): Promise<SavedEntry[]> => {
  const [rows, catalogue, articles] = await Promise.all([
    db
      .select({ kind: savedItem.kind, slug: savedItem.slug, savedAt: savedItem.savedAt })
      .from(savedItem)
      .where(eq(savedItem.userId, userId))
      .orderBy(desc(savedItem.savedAt)),
    getCatalogue(),
    getArticles(),
  ]);
  const messages = new Map(catalogue.messages.map((m) => [m.slug, m]));
  const articleBySlug = new Map(articles.map((a) => [a.slug, a]));
  return rows.flatMap((row): SavedEntry[] => {
    if (row.kind === "message") {
      const item = messages.get(row.slug);
      return item ? [{ kind: "message", slug: row.slug, savedAt: row.savedAt, message: item }] : [];
    }
    const article = articleBySlug.get(row.slug);
    return article ? [{ kind: "article", slug: row.slug, savedAt: row.savedAt, article: summarise(article) }] : [];
  });
});

/** The prayer requests they've sent while signed in, newest first. */
export const getPrayerRequests = cache(async (userId: string) =>
  db
    .select({ id: message.id, body: message.body, status: message.status, followUp: message.followUp, createdAt: message.createdAt })
    .from(message)
    .where(and(eq(message.userId, userId), eq(message.kind, "prayer")))
    .orderBy(desc(message.createdAt))
    .limit(100),
);

/** Which ways in their account has besides an emailed code (Google, say). */
export const getLinkedProviders = cache(async (userId: string) => {
  const rows = await db.select({ providerId: account.providerId }).from(account).where(eq(account.userId, userId));
  return new Set(rows.map((r) => r.providerId));
});
