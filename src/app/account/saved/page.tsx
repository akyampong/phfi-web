import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Bookmark } from "lucide-react";
import { ArticleCard } from "@/components/read/cards";
import { actionButton } from "@/components/ui/styles";
import { MessageCard } from "@/components/watch/cards";
import { getSaved, signedInUser } from "../data";
import { Empty } from "../parts";
import { RemoveButton } from "../remove-button";
import { CardsSkeleton } from "../skeletons";

export const metadata: Metadata = { title: "Saved" };

const SHOW = { all: "All", messages: "Messages", articles: "Articles" } as const;
type Show = keyof typeof SHOW;

/** Everything they've saved, newest first: messages and articles, or just one of the two. */
export default function SavedPage({ searchParams }: PageProps<"/account/saved">) {
  return (
    <Suspense fallback={<CardsSkeleton count={3} heading={false} />}>
      <Saved searchParams={searchParams} />
    </Suspense>
  );
}

async function Saved({ searchParams }: Pick<PageProps<"/account/saved">, "searchParams">) {
  const user = await signedInUser();
  if (!user) return null;
  const [saved, params] = await Promise.all([getSaved(user.id), searchParams]);
  const show: Show = typeof params.show === "string" && params.show in SHOW ? (params.show as Show) : "all";

  if (saved.length === 0)
    return (
      <Empty icon={Bookmark} title="Nothing saved yet" text="Tap Save on any message or article and it’ll wait for you here, ready when you are.">
        <Link href="/watch" className={actionButton}>
          Browse messages
        </Link>
        <Link href="/read" className={actionButton}>
          Browse articles
        </Link>
      </Empty>
    );

  const messages = saved.flatMap((e) => (e.kind === "message" ? [e] : []));
  const articles = saved.flatMap((e) => (e.kind === "article" ? [e] : []));
  const counts: Record<Show, number> = { all: saved.length, messages: messages.length, articles: articles.length };

  return (
    <div>
      <nav aria-label="Show" className="flex flex-wrap gap-2">
        {(Object.keys(SHOW) as Show[]).map((key) => {
          const on = key === show;
          return (
            <Link
              key={key}
              href={key === "all" ? "/account/saved" : `/account/saved?show=${key}`}
              aria-current={on ? "true" : undefined}
              scroll={false}
              className={`inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${
                on ? "bg-ink text-paper" : "bg-ink/[0.06] text-ink hover:bg-ink/10"
              }`}
            >
              {SHOW[key]}
              <span className={`tabular-nums ${on ? "text-paper/70" : "text-muted"}`}>{counts[key]}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-10 flex flex-col gap-16 md:mt-12">
        {show !== "articles" && messages.length > 0 && (
          <section aria-label="Saved messages">
            {show === "all" && <h2 className="mb-6 text-section text-ink">Messages</h2>}
            <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
              {messages.map(({ message }) => (
                <li key={message.slug} className="group/card relative">
                  <MessageCard message={message} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw" />
                  <RemoveButton what="saved" kind="message" slug={message.slug} title={message.title} />
                </li>
              ))}
            </ul>
          </section>
        )}
        {show !== "messages" && articles.length > 0 && (
          <section aria-label="Saved articles">
            {show === "all" && <h2 className="mb-6 text-section text-ink">Articles</h2>}
            <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
              {articles.map(({ article }) => (
                <li key={article.slug} className="group/card relative">
                  <ArticleCard article={article} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw" />
                  <RemoveButton what="saved" kind="article" slug={article.slug} title={article.title} />
                </li>
              ))}
            </ul>
          </section>
        )}
        {((show === "messages" && messages.length === 0) || (show === "articles" && articles.length === 0)) && (
          <p className="text-[1rem] text-body">No saved {show} yet.</p>
        )}
      </div>
    </div>
  );
}
