import { NewsletterForm } from "./newsletter-form";

/**
 * Sign-up for the weekly email: a dark closing panel with everything centred, so the page
 * ends on something solid before the white footer. The form itself is in newsletter-form.tsx;
 * signups are saved for the team to download from /inbox.
 */
export function Newsletter() {
  return (
    <section
      aria-labelledby="newsletter-title"
      className="relative isolate overflow-hidden rounded-squircle-lg bg-night px-5 py-14 text-center sm:px-10 sm:py-20 lg:py-28"
    >
      {/* A soft light from above, so the dark isn't flat */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgba(255,255,255,0.09),rgba(255,255,255,0))]"
      />

      <h2
        id="newsletter-title"
        className="mx-auto max-w-[18ch] text-headline text-balance text-white"
      >
        Stay close through the week
      </h2>
      <p className="mx-auto mt-5 max-w-[46ch] text-lead text-night-text text-balance">
        One short email each week with the verse and prayer points, the latest message, and what’s coming up.
      </p>

      <NewsletterForm />
    </section>
  );
}
