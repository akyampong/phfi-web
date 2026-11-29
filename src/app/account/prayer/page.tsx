import type { Metadata } from "next";
import { Suspense } from "react";
import { HandHeart } from "lucide-react";
import { buttonPrimary } from "@/components/ui/styles";
import { getPrayerRequests, signedInUser } from "../data";
import { Empty, PrayerStatus, SendPrayerButton, formatSent } from "../parts";
import { ListSkeleton } from "../skeletons";

export const metadata: Metadata = { title: "Prayer requests" };

/**
 * The prayer requests they've sent while signed in, in full, each marked "Prayed for" once the
 * prayer team has, or "Received" until then.
 */
export default function PrayerPage() {
  return (
    <Suspense fallback={<ListSkeleton rows={3} />}>
      <Requests />
    </Suspense>
  );
}

async function Requests() {
  const user = await signedInUser();
  if (!user) return null;
  const requests = await getPrayerRequests(user.id);

  return (
    <div className="max-w-[48rem]">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <p className="max-w-[52ch] text-[1.0625rem] leading-relaxed text-body">
          Only our prayer team sees your requests. Each one shows here, and is marked once they’ve prayed for you.
        </p>
        <SendPrayerButton className={`${buttonPrimary} shrink-0`} />
      </div>
      <div className="mt-10 md:mt-12">
        {requests.length === 0 ? (
          <Empty
            icon={HandHeart}
            title="No prayer requests yet"
            text="Whatever you’re carrying, you don’t have to carry it alone. Requests you send while signed in are kept here."
          />
        ) : (
          <ul className="flex flex-col gap-4">
            {requests.map((request) => (
              <li key={request.id} className="rounded-squircle-md bg-canvas p-6 sm:p-7">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <PrayerStatus done={request.status === "done"} />
                  <time dateTime={request.createdAt.toISOString()} className="text-sm text-muted">
                    {formatSent(request.createdAt)}
                  </time>
                </div>
                <p className="mt-4 whitespace-pre-line text-[1.0313rem] leading-relaxed text-body">{request.body}</p>
                {request.followUp && <p className="mt-4 text-sm text-muted">You asked for someone to get in touch.</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
