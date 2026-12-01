import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Check, Clock3, type LucideIcon } from "lucide-react";
import { Cover } from "@/components/art/cover";
import { actionButton, groupUnderline, metaCaps, textLink } from "@/components/ui/styles";
import { MessageRow } from "@/components/watch/cards";
import { meetingTimeZoneId } from "@/config/site";
import { formatDate } from "@/lib/format";
import type { SavedEntry } from "./data";

/** A section of an account page: its heading, an optional link or button on the right, then its contents. */
export function Section({ id, title, action, children }: { id: string; title: string; action?: ReactNode; children: ReactNode }) {
  return (
    // A column that fills its row, so two sections side by side (Recently saved and Prayer
    // requests) end level, and an empty state stretches to match its neighbour
    <section aria-labelledby={`${id}-title`} className="flex h-full flex-col">
      <div className="flex min-h-9 flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <h2 id={`${id}-title`} className="text-section text-ink">
          {title}
        </h2>
        {action}
      </div>
      <div className="mt-6 flex flex-1 flex-col md:mt-7">{children}</div>
    </section>
  );
}

/** "See all →" beside a section heading. */
export function SeeAll({ href, label = "See all" }: { href: string; label?: string }) {
  return (
    <Link href={href} className={textLink}>
      <span className={groupUnderline}>{label}</span>
      <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/** When there's nothing yet: an icon on a soft circle, a line or two, and somewhere to go next. */
export function Empty({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-start rounded-squircle-md bg-canvas p-7 sm:p-9">
      <span aria-hidden className="flex size-11 items-center justify-center rounded-full bg-paper text-ink shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        <Icon className="size-5" />
      </span>
      <p className="mt-5 text-[1.0625rem] font-semibold text-ink">{title}</p>
      <p className="mt-1.5 max-w-[46ch] text-[0.95rem] leading-relaxed text-body">{text}</p>
      {/* At the foot of the card, so side-by-side cards' buttons line up */}
      {children && <div className="mt-auto flex flex-wrap gap-2 pt-7">{children}</div>}
    </div>
  );
}

/** A saved message or article as a compact row: a small picture, what it is, the title and date. */
export function SavedRow({ entry }: { entry: SavedEntry }) {
  if (entry.kind === "message") return <MessageRow message={entry.message} label="Message" />;
  const { article } = entry;
  return (
    <Link href={`/read/${article.slug}`} className="group grid grid-cols-[8.5rem_1fr] items-start gap-3.5">
      <span className="relative block aspect-video overflow-hidden rounded-squircle-xs bg-canvas">
        <Cover photo={article.photo} art={article.art} uid={`saved-row-${article.slug}`} sizes="136px" />
      </span>
      <span className="min-w-0 pt-0.5">
        <span className={`mb-1 block ${metaCaps}`}>Article</span>
        <span className="line-clamp-2 text-[0.95rem] font-semibold leading-snug text-ink">
          <span className={groupUnderline}>{article.title}</span>
        </span>
        <span className={`mt-1.5 block ${metaCaps}`}>
          {formatDate(article.date)} · {article.minutes} min read
        </span>
      </span>
    </Link>
  );
}

/** "Prayed for" once the team has marked it done, "Received" until then. */
export function PrayerStatus({ done }: { done: boolean }) {
  return done ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-paper">
      <Check aria-hidden className="size-3" strokeWidth={3} />
      Prayed for
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-ink/[0.07] px-2.5 py-0.5 text-xs font-semibold text-ink">
      <Clock3 aria-hidden className="size-3" strokeWidth={2.5} />
      Received
    </span>
  );
}

export function formatSent(date: Date) {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: meetingTimeZoneId });
}

/** "Send a prayer request", opening the prayer drawer. */
export function SendPrayerButton({ className = actionButton }: { className?: string }) {
  return (
    <a href="#pray" className={className}>
      Send a prayer request
    </a>
  );
}

/** "48 min left" from where they stopped and how long it is. */
export function timeLeft(seconds: number, length?: number) {
  if (!length) return "In progress";
  const minutes = Math.max(1, Math.round((length - seconds) / 60));
  return minutes >= 60 ? `${Math.floor(minutes / 60)} hr ${minutes % 60} min left` : `${minutes} min left`;
}
