"use client";

import { useActionState, useEffect, useRef } from "react";
import { Check } from "lucide-react";
import { subscribe, type SubscribeState } from "./newsletter-actions";

/**
 * The email field and Subscribe button, and once signed up, a thank-you in their place.
 * Phones: the field and button stacked, each full width and easy to tap. Wider screens: the
 * two together in one bar. Works without JavaScript too.
 */
export function NewsletterForm() {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribe, { status: "idle" });
  const started = useRef<HTMLInputElement>(null);
  const error = state.status === "error" ? state : undefined;

  // When the form appeared, so one sent within moments (a bot) can be told apart
  useEffect(() => {
    if (started.current) started.current.value = String(Date.now());
  }, []);

  if (state.status === "subscribed") {
    return (
      <div role="status" className="mx-auto mt-10 flex max-w-md flex-col items-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-white text-coal">
          <Check aria-hidden className="size-6" strokeWidth={2.5} />
        </span>
        <p className="mt-5 text-title text-white">You’re on the list</p>
        <p className="mt-2 text-[0.98rem] text-night-text">Look out for our next weekly email. Thank you for staying close.</p>
      </div>
    );
  }

  return (
    <form action={action} className="mx-auto mt-10 max-w-md">
      <input ref={started} type="hidden" name="startedAt" defaultValue="" />
      {/* For bots only: hidden from people, so anything typed here means a bot filled it in */}
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor="newsletter-website">Website</label>
        <input id="newsletter-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:gap-2 sm:rounded-squircle-sm sm:bg-white/[0.08] sm:p-1.5 sm:ring-1 sm:ring-white/15 sm:transition-shadow sm:ring-inset sm:focus-within:ring-white/40">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="send"
          placeholder="Your email address"
          // React empties a form once its action finishes; after an error, put back what was typed
          key={error ? `error-${error.email}` : "email"}
          defaultValue={error?.email}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "newsletter-error" : undefined}
          // 16px text on phones: anything smaller and iPhones zoom the page in when it's tapped
          className="h-13 w-full min-w-0 rounded-squircle-xs bg-white/[0.08] px-4 text-base text-white ring-1 ring-white/15 transition-shadow ring-inset placeholder:text-white/45 focus:outline-none focus:ring-white/45 aria-[invalid=true]:ring-[#ff8a80] sm:h-11 sm:flex-1 sm:bg-transparent sm:text-[0.95rem] sm:ring-0 sm:focus:ring-0 sm:aria-[invalid=true]:ring-0"
        />
        <button
          type="submit"
          disabled={pending}
          className="h-13 w-full shrink-0 cursor-pointer rounded-squircle-xs bg-white px-5 text-base font-semibold text-coal transition-[background-color,scale,opacity] duration-200 hover:bg-white/90 active:scale-[0.98] disabled:cursor-default disabled:opacity-70 sm:h-11 sm:w-auto sm:text-[0.95rem]"
        >
          {pending ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      {error ? (
        <p id="newsletter-error" role="alert" className="mt-4 text-sm text-[#ff8a80]">
          {error.message}
        </p>
      ) : (
        <p className="mt-5 text-sm text-night-muted sm:mt-4">No spam. Unsubscribe any time.</p>
      )}
    </form>
  );
}
