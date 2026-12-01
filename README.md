# PHFI Web

Website for Purpose House Fellowship International: live fellowship meetings, a catalog of meeting recaps, and articles.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Cache Components) with TypeScript and Tailwind CSS 4
- [Better Auth](https://www.better-auth.com) for accounts, with no passwords: Google, or a six-digit code by email ([Resend](https://resend.com))
- [Drizzle ORM](https://orm.drizzle.team) on Postgres: Docker in development, a hosted Postgres (such as [Neon](https://neon.tech)) live

## Getting started

```bash
bun install
cp .env.example .env.local   # then set BETTER_AUTH_SECRET (openssl rand -base64 32), POSTGRES_PASSWORD and DATABASE_URL
bun run db:up                # starts Postgres in Docker
bun run db:migrate           # creates the tables
bun run dev
```

Open http://localhost:3000.

## Scripts

| Script | What it does |
| --- | --- |
| `bun run dev` | Start the dev server |
| `bun run build` / `bun start` | Production build and server |
| `bun run lint` / `bun run typecheck` | Checks |
| `bun run auth:generate` | Regenerate `src/db/auth-schema.ts` after changing Better Auth config or plugins |
| `bun run db:up` / `bun run db:down` | Start or stop the local Postgres |
| `bun run db:generate` | Create a migration from schema changes |
| `bun run db:migrate` | Apply migrations |
| `bun run db:studio` | Browse the database |

## Where things live

- `src/app/globals.css` — design tokens (colours, fonts, spacing utilities)
- `src/config/site.ts` — menu and footer links, meeting schedule, social links
- `src/components/layout/` — site header (navbar) and footer
- `src/lib/auth.ts`, `src/lib/auth-client.ts`, `src/lib/session.ts` — authentication
- `src/db/` — database client and schema
- `src/lib/youtube.ts` — live-stream status from the YouTube channel (needs `YOUTUBE_CHANNEL_ID` and `YOUTUBE_API_KEY`; `LIVE_PREVIEW_VIDEO_ID` fakes a live stream in development)
- `src/app/live/` — the live page: YouTube player, live chat, and the meeting schedule in each visitor's time zone

## Deploying

Built for [Vercel](https://vercel.com) (any host that runs `next start` works too). Set these in the host's environment variables (see `.env.example` for what each does):

| Variable | Needed for |
| --- | --- |
| `DATABASE_URL` | Everything signed-in: a hosted Postgres connection string |
| `BETTER_AUTH_SECRET` | Sessions: a new one for the live site (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | Sign-in: the site's address, e.g. `https://phfi.vercel.app` |
| `RESEND_API_KEY`, `EMAIL_FROM` | Sign-in codes by email (needs a domain verified in Resend to email anyone but yourself) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Continue with Google (add `<site>/api/auth/callback/google` as a redirect URI) |
| `YOUTUBE_CHANNEL_ID`, `YOUTUBE_API_KEY` | Watch pages and the live check |
| `TEAM_EMAILS` | Who can open /inbox |
| `ALLOW_INDEXING` | Leave unset until launch, so search engines stay out |

Before the first deploy, and after any schema change, apply the migrations to the live database:

```bash
DATABASE_URL="<the live connection string>" bunx drizzle-kit migrate
```
