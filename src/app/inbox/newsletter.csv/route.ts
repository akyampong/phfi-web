import { asc } from "drizzle-orm";
import { db } from "@/db";
import { newsletterSubscriber } from "@/db/schema";
import { getTeamSession } from "@/lib/team";

/**
 * Everyone signed up for the weekly email, as a spreadsheet (CSV) to import into whichever
 * service sends it: /inbox/newsletter.csv, linked from the inbox. Team only.
 */
export async function GET() {
  if (!(await getTeamSession())) return new Response("Not found", { status: 404 });

  const rows = await db.select().from(newsletterSubscriber).orderBy(asc(newsletterSubscriber.createdAt));
  const cell = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const csv = ["email,signed_up", ...rows.map((r) => `${cell(r.email)},${cell(r.createdAt.toISOString())}`)].join("\r\n");

  const date = new Date().toISOString().slice(0, 10);
  return new Response(`${csv}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="phfi-newsletter-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
