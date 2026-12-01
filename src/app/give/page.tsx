import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, HandHeart, Radio, Sprout } from "lucide-react";
import { AccountCard } from "@/components/give/accounts";
import { Faq } from "@/components/give/faq";
import { GiveWidget } from "@/components/give/give-widget";
import { PageTransition } from "@/components/layout/page-transition";
import { Reveal } from "@/components/ui/reveal";
import { bodyText, groupUnderline, textLink } from "@/components/ui/styles";
import { giveVerse, givingFaqs, givingPromises, givingSupports, onlineGivingReady, paymentMethods } from "@/content/give";
import { TRANSLATION, bibleComUrl } from "@/lib/bible";

export const metadata: Metadata = {
  title: "Give",
  description: onlineGivingReady
    ? "Give to Purpose House Fellowship International online, by MTN Mobile Money, or by bank transfer to GT Bank Ghana."
    : "Give to Purpose House Fellowship International by MTN Mobile Money, or by bank transfer to GT Bank Ghana.",
  alternates: { canonical: "/give" },
};

const supportIcons = [Radio, HandHeart, Sprout];

/**
 * The Give page: the ways to give (mobile money and bank, side by side), what giving does, and
 * questions. Once online giving is connected (onlineGivingReady in content/give.ts), a dark
 * opening panel with the "Give online" card comes first, and the accounts follow as "Other
 * ways to give". Content is in content/give.ts.
 */
export default function GivePage() {
  return (
    <PageTransition>
      <div className="container-page pb-12 md:pb-16 lg:pb-20">
        <div
          className={`content-width flex flex-col gap-24 md:gap-32 lg:gap-40 ${onlineGivingReady ? "pt-2 md:pt-4" : "pt-8 md:pt-10 lg:pt-12"}`}
        >
          {onlineGivingReady ? (
            <>
              <OnlineHero />
              <Ways title="Other ways to give" />
            </>
          ) : (
            // No online giving yet: the page starts with the account details
            <Ways title="Ways to give" page />
          )}

          <section aria-labelledby="supports-title">
            <Reveal>
              <h2 id="supports-title" className="text-headline text-ink">
                What your giving does
              </h2>
            </Reveal>
            <ul className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-3 lg:mt-14">
              {givingSupports.map((item, i) => {
                const Icon = supportIcons[i % supportIcons.length];
                return (
                  <Reveal as="li" key={item.title} order={i}>
                    <span className="flex size-12 items-center justify-center rounded-squircle-xs bg-ink/[0.06] text-ink">
                      <Icon aria-hidden className="size-[1.35rem]" strokeWidth={1.75} />
                    </span>
                    <h3 className="mt-6 text-title text-ink">{item.title}</h3>
                    <p className="mt-2.5 text-[1rem] leading-relaxed text-body">{item.text}</p>
                  </Reveal>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="faq-title" className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-4">
              <h2 id="faq-title" className="text-headline text-ink">
                Questions
              </h2>
              <p className={`mt-4 ${bodyText}`}>Anything else about giving, we’re glad to help.</p>
              {/* Opens the contact drawer */}
              <Link href="#contact" className={`${textLink} mt-6`}>
                <span className={groupUnderline}>Get in touch</span>
                <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
            <Reveal className="lg:col-span-8">
              <Faq items={givingFaqs} />
            </Reveal>
          </section>
        </div>
      </div>
    </PageTransition>
  );
}

const heroPanel =
  "overflow-hidden rounded-squircle-lg bg-night bg-[radial-gradient(ellipse_at_0%_0%,rgba(255,255,255,0.07),transparent_55%)] text-night-text";
const heroText = "mt-5 max-w-[42ch] text-[clamp(1.0625rem,0.98rem+0.35vw,1.1875rem)] leading-[1.6] text-night-text";

function Promises() {
  return (
    <ul className="flex flex-col gap-3">
      {givingPromises.map((promise) => (
        <li key={promise} className="flex items-center gap-3 text-[0.98rem] text-white">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/10">
            <Check aria-hidden className="size-3.5" strokeWidth={2.5} />
          </span>
          {promise}
        </li>
      ))}
    </ul>
  );
}

function Verse({ className = "" }: { className?: string }) {
  return (
    <figure className={`max-w-[44ch] ${className}`}>
      <blockquote className="text-[1.0625rem] leading-relaxed text-white/90">
        <p>“{giveVerse.text}”</p>
      </blockquote>
      <figcaption className="mt-3 text-sm text-night-muted">
        <a href={bibleComUrl(giveVerse.passage)} target="_blank" rel="noreferrer" className="hover:text-white">
          <span className="font-semibold text-white">{giveVerse.reference}</span> · {TRANSLATION}
        </a>
      </figcaption>
    </figure>
  );
}

/** With online giving: why we give on the left, the giving card on the right. */
function OnlineHero() {
  return (
    <section aria-labelledby="give-title" className={heroPanel}>
      {/* Wide screens: words on the left, the card on the right. Phones: the title, then the
          card, then the reassurances and the verse, so the card isn't far down. */}
      <div className="grid gap-x-10 gap-y-10 px-5 py-10 sm:px-10 sm:py-14 lg:grid-cols-12 lg:gap-y-0 lg:px-14 lg:py-16 xl:px-16">
        <div className="lg:col-span-6 lg:self-end">
          <h1 id="give-title" className="text-page text-white">
            Give
          </h1>
          <p className={heroText}>
            Your generosity keeps the fellowship gathering, caring for one another and reaching further. Thank you for giving.
          </p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-center xl:col-span-5 xl:col-start-8">
          <GiveWidget />
        </div>
        <div className="lg:col-span-6 lg:self-start lg:pt-8">
          <Promises />
          <Verse className="mt-12 lg:mt-16" />
        </div>
      </div>
    </section>
  );
}

/**
 * The mobile money and bank accounts, side by side on wide screens. `page`: it's the top of the
 * page (no online giving yet), so its title is the page's, with a word of thanks.
 */
function Ways({ title, page = false }: { title: string; page?: boolean }) {
  const Heading = page ? "h1" : "h2";
  return (
    <section aria-labelledby="ways-title">
      <div className="max-w-[48rem]">
        <Heading id="ways-title" className={page ? "text-page-sm text-ink" : "text-headline text-ink"}>
          {title}
        </Heading>
        <p className={`mt-4 ${bodyText}`}>
          {page && "Your generosity keeps the fellowship gathering, caring for one another and reaching further. "}
          Give straight from your mobile money wallet or your bank, in Ghana or from abroad.
        </p>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:mt-12 lg:gap-6">
        {paymentMethods.map((method, i) => (
          <Reveal key={method.id} order={i} className="flex">
            <AccountCard method={method} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
