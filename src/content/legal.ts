/**
 * The Privacy and Terms pages.
 *
 * DRAFT: written in plain words from what the website actually does (what it stores, which
 * services it uses). Have PHFI's leadership, and ideally someone who knows Ghana's Data
 * Protection Act, read it before launch. If a hosting or email service changes, update the
 * list of services here too. Change `updated` whenever the wording changes.
 */

export type LegalSection = {
  title: string;
  paragraphs?: string[];
  /** A short list after the paragraphs. */
  list?: string[];
  /** Paragraphs after the list. */
  after?: string[];
};

export type LegalPage = {
  title: string;
  /** The line under the title. */
  intro: string;
  /** ISO date of the last change. */
  updated: string;
  sections: LegalSection[];
};

export const privacy: LegalPage = {
  title: "Privacy",
  intro:
    "What we keep when you use this website, why we keep it, and what you can do about it. In short: only what the site needs to work, never sold, and yours to delete.",
  updated: "2026-12-01",
  sections: [
    {
      title: "Who we are",
      paragraphs: [
        "This website belongs to Purpose House Fellowship International (PHFI), a Christian fellowship based in Ghana. “We” and “us” on this page mean PHFI.",
      ],
    },
    {
      title: "What we keep",
      list: [
        "Your account: your name and email address, and your profile picture if you sign in with Google. There’s no password to keep: you sign in with Google or with a code we email you.",
        "What you keep in your account: the messages and articles you save, and how far you’ve watched each message, so you can pick up where you left off.",
        "Prayer requests and messages you send us: what you write, and your name and email address if you give them. Prayer requests can be sent without a name.",
        "The weekly email: your email address and when you signed up, if you sign up for it.",
        "Signing in: when you sign in we note the time, your IP address and your browser, to keep your account secure.",
      ],
      after: ["Your choice of light or dark mode is kept in your own browser, not by us."],
    },
    {
      title: "What we use it for",
      paragraphs: [
        "To run your account, to email you a sign-in code, to pray for you and get in touch if you’ve asked us to, to answer your messages, and to send the weekly email to those who’ve signed up for it.",
        "We don’t sell your information, use it for advertising, or add you to mailing lists you didn’t ask to join.",
      ],
    },
    {
      title: "Who can see it",
      paragraphs: [
        "Prayer requests and messages are read only by the members of our team who look after them, and are never shown publicly.",
        "A few trusted services help us run the site, and handle your information only to do that:",
      ],
      list: [
        "Our hosting and database providers, which run the website and store its information.",
        "Resend, which sends our sign-in emails, and the service that sends our weekly email.",
        "Google, if you choose to sign in with Google.",
        "YouTube, which plays our videos and live streams.",
      ],
    },
    {
      title: "Cookies and videos",
      paragraphs: [
        "We use one cookie of our own, to keep you signed in. We don’t use advertising or tracking cookies.",
        "Our videos and live streams play from YouTube, which may set its own cookies when you watch. Google’s privacy policy covers those.",
      ],
    },
    {
      title: "How long we keep it",
      paragraphs: [
        "Your account and everything in it stay until you delete them. Prayer requests and messages are kept for as long as our team needs them to care for you, and we delete them sooner if you ask. Sign-in records are cleared when they expire. You stay signed up for the weekly email until you unsubscribe, using the link in any of the emails or by sending us a message.",
      ],
    },
    {
      title: "Your choices",
      paragraphs: [
        "You can change your name, or delete your account, at any time from Settings in your account. Deleting it removes your account, what you’ve saved, your watching history and the prayer requests sent from it.",
        "Under Ghana’s Data Protection Act, 2012 (Act 843) you can also ask to see what we hold about you, and to have it corrected or deleted. Send us a message and we’ll take care of it.",
      ],
    },
    {
      title: "Children",
      paragraphs: [
        "Everyone is welcome here. If you’re under 13, please ask a parent or guardian before you make an account or send us a request.",
      ],
    },
    {
      title: "Changes",
      paragraphs: ["If we change how we handle your information, we’ll update this page and the date at the top."],
    },
  ],
};

export const terms: LegalPage = {
  title: "Terms",
  intro: "The few things to know when you use this website. Using the site means you’re happy with them.",
  updated: "2026-12-01",
  sections: [
    {
      title: "Your account",
      paragraphs: [
        "Accounts are free and open to everyone. Keep the email address you sign in with secure, since anyone who can read it can sign in as you. We may close an account that’s used to misuse the site or harm others.",
      ],
    },
    {
      title: "What you send us",
      paragraphs: [
        "Please be kind and honest in the prayer requests and messages you send. Don’t send anything unlawful or abusive, or someone else’s private details without their permission. Our team reads every prayer request in confidence.",
      ],
    },
    {
      title: "Our messages and articles",
      paragraphs: [
        "The messages, articles and artwork on this site belong to PHFI, or are used with permission. You’re welcome to share links and short quotes with credit. Please ask us before republishing a whole message or article.",
        "Scripture taken from the New King James Version®. Copyright © 1982 by Thomas Nelson. Used by permission. All rights reserved.",
      ],
    },
    {
      title: "Giving",
      paragraphs: [
        "Gifts are freely given to support PHFI’s ministry. If you’ve given by mistake, send us a message and we’ll do our best to help.",
      ],
    },
    {
      title: "Other websites",
      paragraphs: [
        "We link to other websites, such as YouTube and Bible.com. They have their own terms and privacy policies, and we aren’t responsible for them.",
      ],
    },
    {
      title: "The site as it is",
      paragraphs: [
        "We work to keep the site running and accurate, but can’t promise it will always be available or free of mistakes. As far as the law allows, we aren’t liable for any loss that comes from using it.",
        "These terms are governed by the laws of Ghana.",
      ],
    },
    {
      title: "Changes",
      paragraphs: ["If we change these terms, we’ll update this page and the date at the top."],
    },
  ],
};
