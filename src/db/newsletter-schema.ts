import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

/**
 * People who signed up for the weekly email from the home page (components/home/newsletter.tsx).
 * One row per address, saved in lower case. The team downloads the list from /inbox to import
 * into whichever email service sends the newsletter.
 */
export const newsletterSubscriber = pgTable("newsletter_subscriber", {
  email: text("email").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
