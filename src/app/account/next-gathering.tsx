"use client";

import Link from "next/link";
import { CalendarPlus, Radio } from "lucide-react";
import { MeetingArt } from "@/components/layout/meeting-art";
import { describeOccurrence, useNow } from "@/components/live/schedule";
import { actionButton, metaCaps } from "@/components/ui/styles";
import { meetingSchedule } from "@/config/site";
import { upcomingMeetings } from "@/lib/schedule";

/**
 * The next meeting, in their own time zone: its artwork, when it is and how long until, with
 * Add to calendar and the live page. The time is only known in the browser, so the card keeps
 * its shape with soft placeholders until it is.
 */
export function NextGathering() {
  const now = useNow();
  const next = now ? upcomingMeetings(meetingSchedule, now)[0] : undefined;
  const block = "animate-pulse rounded-squircle-xs bg-ink/[0.07] motion-reduce:animate-none";

  return (
    <section aria-labelledby="next-gathering-title" className="grid overflow-hidden rounded-squircle-md bg-canvas md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="relative aspect-[2/1] md:aspect-auto md:min-h-[22rem] lg:min-h-[24rem]">
        {next ? (
          <MeetingArt art={next.meeting.art} uid="account-next" className="absolute inset-0 size-full" />
        ) : (
          <span className={`absolute inset-0 ${block} rounded-none`} />
        )}
      </div>
      <div className="flex flex-col justify-center p-7 sm:p-9 md:px-12 md:py-12 lg:px-14">
        <p className={metaCaps}>Your next gathering</p>
        {next ? (
          <>
            <h2 id="next-gathering-title" className="mt-5 text-section text-ink">
              {next.meeting.name}
            </h2>
            <p className="mt-3 text-[1rem] font-medium text-ink">
              {describeOccurrence(next)}
              {next.timed && <span className="font-normal text-muted"> · {fromNow(next.start, now!)}</span>}
            </p>
            <p className="mt-5 max-w-[44ch] text-[1rem] leading-relaxed text-body">{next.meeting.description}</p>
          </>
        ) : (
          <div id="next-gathering-title" className="mt-5 flex flex-col gap-4">
            <span className={`${block} h-7 w-56`} />
            <span className={`${block} h-4 w-64`} />
            <span className={`${block} h-4 w-full max-w-[22rem]`} />
          </div>
        )}
        <div className="mt-9 flex flex-wrap gap-2">
          <a href="/calendar.ics" className={actionButton}>
            <CalendarPlus aria-hidden className="size-4" />
            Add to calendar
          </a>
          <Link href="/live" className={actionButton}>
            <Radio aria-hidden className="size-4" />
            Live page
          </Link>
        </div>
      </div>
    </section>
  );
}

/** "in 2 days", "in 3 hours", "tomorrow". */
function fromNow(target: Date, now: Date) {
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  const minutes = Math.round((target.getTime() - now.getTime()) / 60_000);
  if (minutes < 60) return rtf.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours < 36) return rtf.format(hours, "hour");
  return rtf.format(Math.round(hours / 24), "day");
}
