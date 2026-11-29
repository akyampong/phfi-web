import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { SignInPrompt } from "@/components/auth/sign-in-prompt";
import { Avatar } from "@/components/ui/avatar";
import { getSession } from "@/lib/session";
import { getCounts } from "./data";
import { HeaderSkeleton } from "./skeletons";
import { AccountTabs } from "./tabs";

export const metadata: Metadata = {
  title: { template: "%s · Your account · PHFI", default: "Your account" },
  robots: { index: false, follow: false },
};

/**
 * Someone's own corner of the site, in four tabs: Overview, Saved, Prayer requests and
 * Settings, under their picture and name. The header and each part of a tab load on their
 * own behind placeholders of the same shape, so nothing waits on anything else (messages
 * wait on the YouTube catalogue, and stream in when it's ready). Signed out, the header asks
 * them to sign in and the tabs' parts stay empty; once signed in it all refreshes into place.
 */
export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container-page pb-16 md:pb-20 lg:pb-24">
      <div className="content-width pt-10 md:pt-14 lg:pt-16">
        <Suspense fallback={<HeaderSkeleton />}>
          <AccountHeader />
        </Suspense>
        <div className="mt-10 md:mt-14">{children}</div>
      </div>
    </div>
  );
}

async function AccountHeader() {
  await connection();
  const session = await getSession();
  if (!session)
    return (
      <SignInPrompt
        title="Your account"
        text="Sign in to save messages and articles, pick up videos where you left off, and keep your prayer requests together."
      />
    );

  const { user } = session;
  const counts = await getCounts(user.id);
  const since = new Date(user.createdAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <>
      <header className="flex items-center gap-5 md:gap-7">
        <span className="hidden sm:block">
          <Avatar id={user.id} image={user.image} size={88} />
        </span>
        <span className="sm:hidden">
          <Avatar id={user.id} image={user.image} size={64} />
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-page-sm text-ink">{user.name?.trim() || "Your account"}</h1>
          <p className="mt-2 truncate text-[0.95rem] text-muted">Member since {since}</p>
        </div>
      </header>
      <AccountTabs saved={counts.saved} prayer={counts.prayer} />
    </>
  );
}
