"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, HandHeart, Heart, MessageSquareText, PanelRightClose, PanelRightOpen, Radio, X } from "lucide-react";
import { StartedAgo, useNow } from "@/components/live/schedule";
import { ShareButton } from "@/components/ui/share-button";
import { actionButton } from "@/components/ui/styles";
import { meetingSchedule, meetingTimeZoneId, type Meeting } from "@/config/site";
import type { ThisWeek } from "@/content/home";
import { TRANSLATION, bibleComUrl } from "@/lib/bible";
import { refreshLiveStatus, useLiveStatus } from "@/lib/live-status";
import { useIsDark } from "@/lib/theme";
import { useUnloadWhenHidden } from "@/lib/use-unload-when-hidden";
import { occurrencesBetween, wallDate } from "@/lib/schedule";

type Stream = {
  videoId: string;
  title: string;
  viewers?: number;
  startedAt?: string;
  /** Filmed upright, like a Short (see Broadcast in lib/youtube.ts). */
  vertical?: boolean;
};

/**
 * The live page while a stream is on, in the site's light or dark mode. Wide screens: a live
 * status bar (the meeting, people watching, how long it's been on) and quick actions (share,
 * prayer request, give, YouTube, theatre mode), then the player with a panel beside it to chat
 * or pray along with this week's verse and prayer points. Phones and tablets: laid out like the
 * YouTube app, filling the screen with nothing to scroll (see the return below).
 *
 * It keeps itself current from the page's shared live check: the watching count updates, and
 * if the stream ends while someone is here they see a calm "stream has ended" screen rather
 * than being sent away.
 */
export function LiveExperience({ stream, host, week }: { stream: Stream; host: string; week: ThisWeek }) {
  const status = useLiveStatus({ live: true, ...stream });
  const now = useNow();
  const [theatre, setTheatre] = useState(false);
  const [tab, setTab] = useState<"chat" | "pray">("chat");
  /** An upright stream on a phone: whether the chat is pulled up over the video. */
  const [sheetOpen, setSheetOpen] = useState(false);
  const vertical = Boolean(stream.vertical);
  // Only trust "not live" once this page has asked for itself (not from an earlier page).
  const [checked, setChecked] = useState(false);
  const dark = useIsDark();

  const playerSrc = `https://www.youtube.com/embed/${stream.videoId}?autoplay=1&rel=0&playsinline=1`;
  // YouTube only shows its chat on the site named here; dark_theme matches the page's mode.
  const chatSrc = `https://www.youtube.com/live_chat?v=${stream.videoId}&embed_domain=${host}&dark_theme=${dark ? 1 : 0}`;
  const playerRef = useRef<HTMLIFrameElement>(null);
  const chatRef = useRef<HTMLIFrameElement>(null);
  // Leaving /live keeps the page alive but hidden (so it can come back instantly), and a
  // hidden player would go on playing out of sight. So both are unloaded when it's hidden.
  useUnloadWhenHidden(playerRef);
  useUnloadWhenHidden(chatRef);

  useEffect(() => {
    void refreshLiveStatus().finally(() => setChecked(true));
  }, []);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  const ended = checked && !status.live;
  const viewers = status.live ? (status.viewers ?? stream.viewers) : undefined;
  const meeting = now ? currentMeeting(now) : undefined;
  const title = (status.live && status.title) || stream.title;

  const badge = ended ? (
    <span className="inline-flex h-6 items-center rounded-[0.4rem] bg-ink/10 px-2 text-[0.7rem] font-bold uppercase tracking-[0.06em] lg:h-7 lg:rounded-squircle-xs lg:px-2.5 lg:text-xs">
      Ended
    </span>
  ) : (
    <span className="inline-flex h-6 items-center gap-1 rounded-[0.4rem] bg-live px-2 text-[0.7rem] font-bold uppercase tracking-[0.06em] text-white lg:h-7 lg:gap-1.5 lg:rounded-squircle-xs lg:px-2.5 lg:text-xs">
      <Radio aria-hidden className="animate-live size-3 lg:size-3.5" strokeWidth={2.25} />
      Live
    </span>
  );
  const watching = viewers !== undefined && `${viewers.toLocaleString()} watching`;
  const started = !ended && stream.startedAt && <StartedAgo at={stream.startedAt} />;

  // Share, prayer request, give and YouTube: a wrapping row on wide screens, and on phones one
  // row that scrolls sideways, like the buttons under a YouTube video
  const actions = (chip: string) => (
    <>
      <ShareButton title={title} path="/live" className={chip} />
      <Link href="#pray" className={chip}>
        <HandHeart aria-hidden className="size-4" />
        Prayer request
      </Link>
      <Link href="/give" className={chip}>
        <Heart aria-hidden className="size-4" />
        Give
      </Link>
      <a href={`https://www.youtube.com/watch?v=${stream.videoId}`} target="_blank" rel="noreferrer" className={chip}>
        YouTube
        <ArrowUpRight aria-hidden className="size-4" />
      </a>
    </>
  );

  return (
    // Wide screens: the status bar and actions, the player with the chat beside it, then the title.
    // Phones and tablets: like the YouTube app, the screen is the stream and nothing to scroll:
    // the player edge to edge at the top, the title and details, the actions, and the chat
    // filling the rest. Turned on its side, a phone shows the player at full height instead.
    // An upright stream (filmed on a phone) gets the screen to itself, like an upright YouTube
    // live: the player fills it above a slim strip of title and actions, and the chat slides
    // up over the lower part of the video from a "Chat" button.
    <section
      aria-label={title}
      data-live-app
      className="lg:container-page max-lg:flex max-lg:h-[calc(100svh-3.5rem)] max-lg:flex-col lg:pb-24 lg:pt-6 phone-landscape:block phone-landscape:h-auto"
    >
      {/* Wide screens: what's on and how many are here, with the quick actions */}
      <div className="hidden flex-wrap items-center justify-between gap-x-6 gap-y-3 lg:flex">
        <div aria-live="polite" className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          {badge}
          {meeting && <span className="font-semibold">{meeting.name}</span>}
          {watching && <span className="text-muted">{watching}</span>}
          {started && <span className="text-muted">{started}</span>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {actions(actionButton)}
          {/* Theatre mode: hide the side panel so the player gets the full width */}
          <button type="button" onClick={() => setTheatre((t) => !t)} aria-pressed={theatre} className={actionButton}>
            {theatre ? <PanelRightOpen aria-hidden className="size-4" /> : <PanelRightClose aria-hidden className="size-4" />}
            {theatre ? "Show chat" : "Theatre mode"}
          </button>
        </div>
      </div>

      <div
        // overflow-hidden: the chat sheet waits below the screen while closed, without making the page scroll
        className={`max-lg:relative max-lg:flex max-lg:min-h-0 max-lg:flex-1 max-lg:flex-col max-lg:overflow-hidden lg:mt-4 lg:grid lg:gap-5 phone-landscape:block ${
          theatre ? "" : "lg:grid-cols-[minmax(0,1fr)_24rem]"
        }`}
      >
        {/* The player: edge to edge on phones (the full height of the screen when turned sideways) */}
        <div
          className={`bg-black lg:bg-transparent phone-landscape:h-[calc(100svh-3.5rem)] ${
            vertical ? "max-lg:flex max-lg:min-h-0 max-lg:flex-1 max-lg:justify-center" : "shrink-0"
          }`}
        >
          {/* Upright on phones: as tall as the space allows, and as wide as that makes it. Wide
              screens keep the usual frame, where YouTube fits an upright video in the middle. */}
          <div
            className={`relative aspect-video overflow-hidden bg-black lg:rounded-squircle-lg ${
              vertical
                ? "max-lg:aspect-[9/16] max-lg:h-full max-lg:max-w-full"
                : "phone-landscape:mx-auto phone-landscape:h-full phone-landscape:w-[calc((100svh-3.5rem)*16/9)] phone-landscape:max-w-full"
            } ${theatre ? "mx-auto lg:max-w-[calc((100svh-11rem)*16/9)]" : ""}`}
          >
            <iframe
              ref={playerRef}
              data-src={playerSrc}
              // The standard player, not youtube-nocookie: the privacy-mode player can't see a
              // viewer's YouTube sign-in, so YouTube often answers it with "confirm you're not a bot".
              src={playerSrc}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              // YouTube refuses to play embeds that arrive without the page's address.
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 size-full"
            />
            {ended && <EndedScreen videoId={stream.videoId} />}
          </div>
        </div>

        {/* Phones and tablets: the title and details under the player, then the actions */}
        <div className={`shrink-0 px-4 pt-3.5 md:px-8 lg:hidden ${vertical ? "pb-[max(0.875rem,env(safe-area-inset-bottom))]" : ""}`}>
          <h1 className={`${vertical ? "line-clamp-1" : "line-clamp-2"} text-[1.0625rem] font-semibold leading-snug text-ink`}>{title}</h1>
          <p aria-live="polite" className="mt-2 flex items-center gap-2 overflow-hidden whitespace-nowrap text-[0.8125rem] text-muted">
            {badge}
            {[meeting?.name, watching].filter(Boolean).join(" · ")}
            {started && (
              <>
                {(meeting || watching) && <span aria-hidden>·</span>}
                <span className="truncate">{started}</span>
              </>
            )}
          </p>
          <div className="-mx-4 mt-3.5 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:-mx-8 md:px-8 [&::-webkit-scrollbar]:hidden">
            {vertical && (
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                aria-expanded={sheetOpen}
                aria-controls="live-panel"
                className={`${actionButton} shrink-0`}
              >
                <MessageSquareText aria-hidden className="size-4" />
                Chat
              </button>
            )}
            {actions(`${actionButton} shrink-0`)}
          </div>
        </div>

        {/* Chat and Pray along: beside the player on wide screens (same height); on phones and
            tablets they fill the rest of the screen under the actions, or for an upright stream
            slide up over the video as a sheet */}
        {/* Just an outline in light mode (a slight lift in dark, where an outline alone reads faintly).
            Everything inside sits 6px in from the panel's edge, so the panel's outline shows all the
            way round, and inner corners are the panel's 18px less that gap: 12px (rounded-squircle-xs) */}
        <aside
          id="live-panel"
          className={`flex flex-col gap-1.5 overflow-hidden rounded-squircle-sm p-1.5 ring-1 ring-rule ring-inset dark:bg-canvas ${
            vertical
              ? `max-lg:absolute max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-20 max-lg:h-[min(62%,32rem)] max-lg:rounded-b-none max-lg:bg-paper max-lg:pb-[max(0.375rem,env(safe-area-inset-bottom))] max-lg:shadow-[0_-16px_48px_rgba(0,0,0,0.4)] max-lg:ring-0 max-lg:transition-[translate,visibility] max-lg:duration-300 max-lg:ease-out motion-reduce:transition-none ${
                  sheetOpen ? "" : "max-lg:invisible max-lg:translate-y-full"
                }`
              : "max-lg:mx-3 max-lg:mb-[max(0.75rem,env(safe-area-inset-bottom))] max-lg:mt-3.5 max-lg:min-h-0 max-lg:flex-1 md:max-lg:mx-8 phone-landscape:h-[85svh]"
          } ${theatre ? "lg:hidden" : ""}`}
        >
          <div role="tablist" aria-label="Alongside the stream" className="flex items-center gap-1">
            <TabButton id="chat" active={tab === "chat"} onClick={() => setTab("chat")}>
              Chat
            </TabButton>
            <TabButton id="pray" active={tab === "pray"} onClick={() => setTab("pray")}>
              Pray along
            </TabButton>
            {vertical && (
              <button
                type="button"
                aria-label="Close chat"
                onClick={() => setSheetOpen(false)}
                className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-squircle-xs text-muted transition-colors hover:bg-ink/5 hover:text-ink lg:hidden"
              >
                <X aria-hidden className="size-5" />
              </button>
            )}
          </div>
          <div role="tabpanel" id="live-panel-chat" aria-labelledby="live-tab-chat" hidden={tab !== "chat"}
            className="relative min-h-0 flex-1 overflow-hidden rounded-squircle-xs"
          >
            <iframe
              ref={chatRef}
              data-src={chatSrc}
              src={chatSrc}
              title="Live chat"
              className="absolute inset-0 size-full"
            />
          </div>
          <div
            role="tabpanel"
            id="live-panel-pray"
            aria-labelledby="live-tab-pray"
            hidden={tab !== "pray"}
            className="min-h-0 flex-1 overflow-y-auto px-3.5 pb-4 pt-2"
          >
            <PrayAlong week={week} />
          </div>
        </aside>
      </div>

      <h1 className="mt-6 hidden max-w-[40ch] text-headline text-balance text-ink lg:block">
        {title}
      </h1>
    </section>
  );
}

/** On the dark "stream has ended" overlay, which is dark in both modes. */
const overlayButton =
  "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-squircle-xs bg-white/15 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/25 focus-visible:outline-white";

function TabButton({
  id,
  active,
  onClick,
  children,
}: {
  id: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      id={`live-tab-${id}`}
      aria-controls={`live-panel-${id}`}
      aria-selected={active}
      onClick={onClick}
      className={`h-9 flex-1 cursor-pointer rounded-squircle-xs text-sm font-semibold transition-colors ${
        active ? "bg-ink text-paper" : "text-muted hover:bg-ink/5 hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

/** This week's verse and prayer points, to pray along with during the meeting. */
function PrayAlong({ week }: { week: ThisWeek }) {
  return (
    <div className="flex flex-col gap-7">
      <figure>
        <figcaption className="text-xs font-semibold uppercase text-muted">This week’s verse</figcaption>
        <blockquote className="mt-3 text-[1.05rem] leading-relaxed text-ink">
          <p>“{week.verse.text}”</p>
        </blockquote>
        <a
          href={bibleComUrl(week.verse.passage)}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block text-sm text-muted underline-offset-4 hover:text-ink"
        >
          <span className="font-semibold text-ink">{week.verse.reference}</span> · {TRANSLATION}
        </a>
      </figure>
      <div>
        <h2 className="text-xs font-semibold uppercase text-muted">Prayer points</h2>
        <ul className="mt-4 flex flex-col gap-4">
          {week.prayerPoints.map((point) => (
            <li key={point}>
              <p className="text-[0.98rem] leading-relaxed text-body">{point}</p>
            </li>
          ))}
        </ul>
      </div>
      <Link
        href="#pray"
        className="inline-flex h-10 items-center justify-center self-start rounded-squircle-xs bg-ink px-4 text-sm font-semibold text-paper transition-[background-color,scale] duration-200 hover:bg-ink/85 active:scale-[0.98]"
      >
        Send a prayer request
      </Link>
    </div>
  );
}

/** Over the player once the stream has finished, instead of sending the viewer away. */
function EndedScreen({ videoId }: { videoId: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-night/90 p-6 text-center backdrop-blur-md">
      <div>
        <h2 className="text-[clamp(1.375rem,1.1rem+1vw,2rem)] font-semibold text-white">The stream has ended</h2>
        <p className="mx-auto mt-2 max-w-[38ch] text-white/70">
          Thank you for joining us. The recording will be on YouTube shortly.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <a
          href={`https://www.youtube.com/watch?v=${videoId}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 items-center gap-1.5 rounded-squircle-xs bg-white px-4 text-sm font-semibold text-coal transition-colors hover:bg-white/90"
        >
          Watch on YouTube
          <ArrowUpRight aria-hidden className="size-4" />
        </a>
        <Link href="/" className={overlayButton}>
          Back to home
        </Link>
      </div>
    </div>
  );
}

/**
 * The meeting this stream belongs to, if it's within one: from 30 minutes before a meeting's
 * start until an hour after it should finish. Untimed meetings count for their whole day.
 */
function currentMeeting(now: Date): Meeting | undefined {
  const found = occurrencesBetween(meetingSchedule, new Date(now.getTime() - 36 * 3_600_000), now);
  const t = now.getTime();
  const match = found.findLast((o) => {
    if (!o.timed) {
      const day = wallDate(now, meetingTimeZoneId);
      const meet = wallDate(o.start, meetingTimeZoneId);
      return day.year === meet.year && day.month === meet.month && day.day === meet.day;
    }
    const start = o.start.getTime();
    return t >= start - 30 * 60_000 && t <= start + (o.meeting.durationMinutes + 60) * 60_000;
  });
  return match?.meeting;
}
