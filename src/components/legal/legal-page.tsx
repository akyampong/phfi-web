import Link from "next/link";
import { PageTransition } from "@/components/layout/page-transition";
import { bodyText, hoverUnderline } from "@/components/ui/styles";
import type { LegalPage } from "@/content/legal";
import { formatDate } from "@/lib/format";

const text = "text-[1.0625rem] leading-[1.7] text-body";

/**
 * The Privacy and Terms pages: a title, a line about the page and when it last changed, then
 * its sections in one readable column, ending with how to ask a question.
 */
export function LegalPageView({ page }: { page: LegalPage }) {
  return (
    <PageTransition>
      <div className="container-page pb-16 pt-8 md:pb-24 md:pt-10 lg:pb-28 lg:pt-12">
        <article className="content-width">
          <header className="max-w-[44rem]">
            <h1 className="text-page-sm text-ink">{page.title}</h1>
            <p className={`mt-5 ${bodyText}`}>{page.intro}</p>
            <p className="mt-5 text-sm text-muted">
              Last updated <time dateTime={page.updated}>{formatDate(page.updated)}</time>
            </p>
          </header>

          <div className="mt-14 flex max-w-[44rem] flex-col gap-12 md:mt-16 md:gap-14">
            {page.sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-title text-ink">{section.title}</h2>
                {section.paragraphs?.map((p) => (
                  <p key={p} className={`mt-4 ${text}`}>
                    {p}
                  </p>
                ))}
                {section.list && (
                  <ul className="mt-4 flex list-disc flex-col gap-3 pl-5 marker:text-muted">
                    {section.list.map((item) => (
                      <li key={item} className={`pl-1 ${text}`}>
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
                {section.after?.map((p) => (
                  <p key={p} className={`mt-4 ${text}`}>
                    {p}
                  </p>
                ))}
              </section>
            ))}

            <section>
              <h2 className="text-title text-ink">Questions</h2>
              <p className={`mt-4 ${text}`}>
                <Link href="#contact" className={`font-semibold text-ink ${hoverUnderline}`}>
                  Send us a message
                </Link>{" "}
                and someone from our team will get back to you.
              </p>
            </section>
          </div>
        </article>
      </div>
    </PageTransition>
  );
}
