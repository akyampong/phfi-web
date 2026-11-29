import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Bookmark, HandHeart } from "lucide-react";
import { actionButton, buttonPrimary } from "@/components/ui/styles";
import { MessageCard } from "@/components/watch/cards";
import { getCatalogue } from "@/lib/watch";
import { getCounts, getPrayerRequests, getSaved, getWatching, signedInUser } from "./data";
import { NextGathering } from "./next-gathering";
import { Empty, PrayerStatus, SavedRow, SeeAll, Section, SendPrayerButton, formatSent, timeLeft } from "./parts";
import { RemoveButton } from "./remove-button";
import { CardsSkeleton, GatheringSkeleton, ListSkeleton } from "./skeletons";

export const metadata: Metadata = { title: { absolute: "Your account · PHFI" } };

const cardSizes = "(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw";

/**
 * The account's first tab: the next gathering, messages to pick up where they left off (or,
 * with nothing started, the latest ones to begin with), and the newest of what they've saved
 * and the prayer requests they've sent. Each part loads on its own.
 */
export default function OverviewPage() {
  return (
    <div className="flex flex-col gap-20 md:gap-24">
      <Suspense fallback={<GatheringSkeleton />}>
        <Gathering />
      </Suspense>
      <Suspense fallback={<CardsSkeleton />}>
        <ContinueWatching />
      </Suspense>
      <div className="grid gap-20 md:gap-24 lg:grid-cols-2 lg:gap-x-16">
        <Suspense fallback={<ListSkeleton />}>
          <RecentlySaved />
        </Suspense>
        <Suspense fallback={<ListSkeleton />}>
          <RecentPrayer />
        </Suspense>
      </div>
    </div>
  );
}

/** The next gathering, for those signed in (it's the same for everyone, but sits in their account). */
async function Gathering() {
  return (await signedInUser()) ? <NextGathering /> : null;
}

async function ContinueWatching() {
  const user = await signedInUser();
  if (!user) return null;
  const watching = (await getWatching(user.id)).slice(0, 3);

  if (watching.length === 0) {
    // Nothing started yet: the newest messages, to begin with
    const latest = (await getCatalogue()).messages.filter((m) => m.kind !== "clip").slice(0, 3);
    if (latest.length === 0) return null;
    return (
      <Section id="start" title="Start watching" action={<SeeAll href="/watch" label="All messages" />}>
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
          {latest.map((item, i) => (
            <li key={item.slug} className={i === 2 ? "sm:hidden lg:block" : ""}>
              <MessageCard message={item} sizes={cardSizes} />
            </li>
          ))}
        </ul>
      </Section>
    );
  }

  return (
    <Section id="continue" title="Continue watching">
      <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
        {watching.map(({ message, seconds, length }) => (
          <li key={message.slug} className="group/card relative">
            <MessageCard message={message} sizes={cardSizes} progress={length ? seconds / length : undefined} detail={timeLeft(seconds, length)} />
            <RemoveButton what="progress" slug={message.slug} title={message.title} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

async function RecentlySaved() {
  const user = await signedInUser();
  if (!user) return null;
  const saved = await getSaved(user.id);
  return (
    <Section id="recent-saved" title="Recently saved" action={saved.length > 0 ? <SeeAll href="/account/saved" /> : undefined}>
      {saved.length === 0 ? (
        <Empty icon={Bookmark} title="Nothing saved yet" text="Tap Save on any message or article and it’ll wait for you here.">
          <Link href="/watch" className={actionButton}>
            Watch
          </Link>
          <Link href="/read" className={actionButton}>
            Read
          </Link>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-6">
          {saved.slice(0, 4).map((entry) => (
            <li key={`${entry.kind}-${entry.slug}`}>
              <SavedRow entry={entry} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

async function RecentPrayer() {
  const user = await signedInUser();
  if (!user) return null;
  const [requests, counts] = await Promise.all([getPrayerRequests(user.id), getCounts(user.id)]);
  return (
    <Section id="recent-prayer" title="Prayer requests" action={requests.length > 0 ? <SeeAll href="/account/prayer" /> : undefined}>
      {requests.length === 0 ? (
        <Empty
          icon={HandHeart}
          title="Nothing you’re carrying is too small"
          text="Send a prayer request and our prayer team will pray for you by name. You’ll see here when they have."
        >
          <SendPrayerButton className={buttonPrimary} />
        </Empty>
      ) : (
        <>
          <p className="text-[0.95rem] text-muted">
            {counts.prayed > 0
              ? `Our prayer team has prayed for ${counts.prayed === counts.prayer ? (counts.prayer === 1 ? "your request" : `all ${counts.prayer} of your requests`) : `${counts.prayed} of your ${counts.prayer} requests`}.`
              : `${counts.prayer === 1 ? "Your request is" : "Your requests are"} with our prayer team.`}
          </p>
          <ul className="mt-6 flex flex-col gap-7">
            {requests.slice(0, 3).map((request) => (
              <li key={request.id}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <PrayerStatus done={request.status === "done"} />
                  <time dateTime={request.createdAt.toISOString()} className="text-sm text-muted">
                    {formatSent(request.createdAt)}
                  </time>
                </div>
                <p className="mt-2.5 line-clamp-2 text-[0.98rem] leading-relaxed text-body">{request.body}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  );
}
