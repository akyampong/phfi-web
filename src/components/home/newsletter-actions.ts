"use server";

import { headers } from "next/headers";
import { db } from "@/db";
import { newsletterSubscriber } from "@/db/schema";

export type SubscribeState =
  | { status: "idle" }
  | { status: "subscribed" }
  | { status: "error"; message: string; email: string };

/** Anyone signing up more than this many times in ten minutes is asked to wait. */
const PER_TEN_MINUTES = 5;
const recent = new Map<string, number[]>();

/**
 * Signs someone up for the weekly email. Signing up twice is fine: they're told they're on the
 * list either way, so the form never reveals whether an address was already there.
 * Bots are turned away quietly, as with prayer requests (see drawers/actions.ts): a hidden
 * "website" field people never see, and forms sent within three seconds of appearing.
 */
export async function subscribe(_previous: SubscribeState, form: FormData): Promise<SubscribeState> {
  const raw = form.get("email");
  const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";

  const website = form.get("website");
  const startedAt = Number(form.get("startedAt"));
  if ((typeof website === "string" && website) || !Number.isFinite(startedAt) || Date.now() - startedAt < 3_000) {
    return { status: "subscribed" };
  }

  if (!email) return { status: "error", message: "Please enter your email address.", email };
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", message: "That email address doesn’t look right.", email };
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (times.length >= PER_TEN_MINUTES) return { status: "error", message: "Please try again in a few minutes.", email };
  recent.set(ip, [...times, now]);

  try {
    await db.insert(newsletterSubscriber).values({ email }).onConflictDoNothing();
  } catch (error) {
    console.error("[newsletter] Could not save a signup:", error);
    return { status: "error", message: "Something went wrong on our side. Please try again in a moment.", email };
  }
  return { status: "subscribed" };
}
