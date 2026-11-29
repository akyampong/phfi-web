import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import { auth } from "./auth";

/**
 * Reads the signed-in user for this request.
 * Wrapped in React `cache` so several components can call it during one render
 * without repeating the lookup. Call it only inside a <Suspense> boundary.
 * It's always request-time work (better-auth checks the session's expiry against the clock),
 * so it says so with connection() rather than leaving Next to find a clock read mid-prerender.
 */
export const getSession = cache(async () => {
  await connection();
  return auth.api.getSession({ headers: await headers() });
});
