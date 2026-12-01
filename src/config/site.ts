export type NavItem = {
  label: string;
  href: string;
  /** Other path prefixes that should mark this item as active. */
  match?: string[];
  /** Show the red live indicator on this item while a meeting is streaming. */
  showsLive?: boolean;
};

export const siteConfig = {
  name: "Purpose House Fellowship International",
  shortName: "PHFI",
  description:
    "Live fellowship every Tuesday and Thursday, and teaching to keep with you all week.",
};

/**
 * Whether search engines may list the site: only with ALLOW_INDEXING=1, set once the sample
 * content has been replaced and the site is launched. Read at build time.
 */
export const indexingAllowed = process.env.ALLOW_INDEXING === "1";

export const mainNav: NavItem[] = [
  // Only the home page itself marks it as active (see nav-list.tsx), not every page under "/"
  { label: "Home", href: "/" },
  { label: "Watch", href: "/watch", match: ["/live", "/podcast"], showsLive: true },
  { label: "Read", href: "/read", match: ["/topics", "/scripture"] },
  { label: "Give", href: "/give" },
  { label: "About", href: "/about" },
];

export const footerNav: { title: string; links: NavItem[] }[] = [
  {
    title: "Watch",
    links: [
      { label: "Meeting times", href: "/#meeting-times" },
      { label: "Recaps", href: "/watch" },
      { label: "Series", href: "/watch/series" },
      { label: "Clips", href: "/watch/clips" },
    ],
  },
  {
    title: "Read",
    links: [
      { label: "Articles", href: "/read" },
      { label: "Topics", href: "/read#all" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "Our story", href: "/about" },
      { label: "What we believe", href: "/about#beliefs" },
      { label: "Leadership", href: "/about#leadership" },
      { label: "Give", href: "/give" },
      // These two open the prayer request and contact drawers
      { label: "Prayer request", href: "#pray" },
      { label: "Contact", href: "#contact" },
    ],
  },
];

// TODO: confirm meeting start times and time zone. These are placeholders.
/** The label shown to visitors, e.g. "Times are GMT". */
export const meetingTimeZone = "GMT";
/** The same zone as an IANA name, used to convert meeting times into each visitor's own time zone. */
export const meetingTimeZoneId = "Etc/GMT";

/** Abstract artwork shown beside a meeting in the menu (see meeting-art.tsx). */
export type MeetingArt = "sunset" | "together" | "midnight";

/**
 * How each meeting looks wherever it appears (its bento tile, its thumbnail in the menu
 * drawer): one flat colour with one large tone-on-tone shape (see TonalArtwork). Change a
 * meeting's look here and every place that shows it follows.
 */
export const meetingLook: Record<MeetingArt, { colour: string; motif: "sunset" | "orbits" | "moon" }> = {
  sunset: { colour: "#c2410c", motif: "sunset" },
  together: { colour: "#be185d", motif: "orbits" },
  midnight: { colour: "#4a2272", motif: "moon" },
};

export type Meeting = {
  name: string;
  /** Day of the week: 0 is Sunday, 1 Monday … 6 Saturday. */
  weekday: number;
  /** "weekly" meets every week; "last" meets on the last such weekday of the month. */
  frequency: "weekly" | "last";
  /** Short description shown under the name, e.g. "Tuesdays, 7:00 PM". */
  summary: string;
  /** Start time in the meeting time zone, 24-hour "HH:MM". Leave out when there is no fixed start. */
  startTime?: string;
  /** How long it runs, for calendar entries. */
  durationMinutes: number;
  /** One or two sentences about the meeting, for the home page. */
  description: string;
  art: MeetingArt;
};

export const meetingSchedule: Meeting[] = [
  {
    name: "Tuesday Fellowship",
    weekday: 2,
    frequency: "weekly",
    summary: "Tuesdays, 7:00 PM",
    startTime: "19:00",
    durationMinutes: 90, // TODO: confirm
    description: "Worship, prayer and teaching through a series, book by book. The heart of our week.",
    art: "sunset",
  },
  {
    name: "Thursday Fellowship",
    weekday: 4,
    frequency: "weekly",
    summary: "Thursdays, 7:00 PM",
    startTime: "19:00",
    durationMinutes: 90, // TODO: confirm
    description: "A lighter midweek gathering: a short word, open conversation and praying for one another.",
    art: "together",
  },
  {
    name: "Jericho Hour",
    weekday: 3,
    frequency: "last",
    summary: "Last Wednesday of the month, into Thursday",
    durationMinutes: 120,
    description: "Our end-of-month prayer meeting: two hours of prayer together.",
    art: "midnight",
  },
];

/** Add each account as it is confirmed. Only links listed here are shown. */
export const socialLinks: { label: string; href: string }[] = [];
