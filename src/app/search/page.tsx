import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Search } from "lucide-react";
import { PageTransition } from "@/components/layout/page-transition";
import { ArticleCard } from "@/components/read/cards";
import { bodyText, buttonSecondary } from "@/components/ui/styles";
import { MessageCard, SeriesPoster } from "@/components/watch/cards";
import { search } from "@/lib/search";

export const metadata: Metadata = {
  title: "Search",
  description: "Search Purpose House messages, series and articles.",
  // Result pages aren't worth listing in search engines
  robots: { index: false, follow: true },
};

/** Messages shown at most; past that, a nudge to add a word. */
const MESSAGE_LIMIT = 24;

const cardSizes = "(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw";

/**
 * Site search (/search?q=…), where the header's search field goes: matching series, messages
 * and articles, each in their own cards. See lib/search.ts for how matches are found and ranked.
 */
export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <PageTransition>
      <div className="container-page pb-12 pt-8 md:pb-16 md:pt-10 lg:pb-20 lg:pt-12">
        <div className="content-width">
          <h1 className="text-page-sm text-ink">Search</h1>
          <Suspense fallback={<SearchField query="" />}>
            <Results searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </PageTransition>
  );
}

function SearchField({ query }: { query: string }) {
  return (
    <Form action="/search" role="search" className="relative mt-8 max-w-[40rem]">
      <label htmlFor="page-search" className="sr-only">
        Search messages, series and articles
      </label>
      <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
      <input
        // A new search fills the field afresh
        key={query}
        id="page-search"
        name="q"
        type="search"
        defaultValue={query}
        placeholder="Messages, series, articles, a passage…"
        autoComplete="off"
        className="h-14 w-full rounded-squircle-sm border border-rule bg-paper pl-12 pr-4 text-[1.05rem] text-ink placeholder:text-muted focus:border-ink focus:outline-none"
      />
    </Form>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 100) ?? "";
  const { series, messages, articles } = await search(query);
  const total = series.length + messages.length + articles.length;

  return (
    <>
      <SearchField query={query} />
      <div aria-live="polite" className="mt-14 md:mt-16">
        {!query ? (
          <p className={`max-w-[52ch] ${bodyText}`}>
            Look for a message, a series, an article, a speaker or a Bible passage, such as “prayer” or “Romans 8”.
          </p>
        ) : total === 0 ? (
          <div className="flex flex-col items-start gap-6 rounded-squircle-md bg-canvas px-6 py-12 sm:px-10 sm:py-16">
            <div>
              <p className="text-title text-ink">Nothing found for “{query}”</p>
              <p className="mt-2 max-w-[52ch] text-body">Try fewer words, or a different spelling. Or have a look through everything:</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/watch" className={buttonSecondary}>
                All messages
              </Link>
              <Link href="/read" className={buttonSecondary}>
                All articles
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-16 md:gap-20">
            <p className="text-[0.95rem] text-muted">
              {total === 1 ? "1 result" : `${total} results`} for “{query}”
            </p>

            {series.length > 0 && (
              <ResultSection id="series" title="Series">
                <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
                  {series.map((s) => (
                    <li key={s.slug}>
                      <SeriesPoster series={s} sizes={cardSizes} />
                    </li>
                  ))}
                </ul>
              </ResultSection>
            )}

            {messages.length > 0 && (
              <ResultSection id="messages" title="Messages">
                <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
                  {messages.slice(0, MESSAGE_LIMIT).map((m) => (
                    <li key={m.slug}>
                      <MessageCard message={m} sizes={cardSizes} withSummary />
                    </li>
                  ))}
                </ul>
                {messages.length > MESSAGE_LIMIT && (
                  <p className="mt-10 text-[0.95rem] text-muted">
                    Showing the {MESSAGE_LIMIT} best of {messages.length} messages. Add a word to narrow it down.
                  </p>
                )}
              </ResultSection>
            )}

            {articles.length > 0 && (
              <ResultSection id="articles" title="Articles">
                <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
                  {articles.map((a) => (
                    <li key={a.slug}>
                      <ArticleCard article={a} sizes={cardSizes} />
                    </li>
                  ))}
                </ul>
              </ResultSection>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function ResultSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-section text-ink">
        {title}
      </h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}
