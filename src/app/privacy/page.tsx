import type { Metadata } from "next";
import { LegalPageView } from "@/components/legal/legal-page";
import { privacy } from "@/content/legal";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Purpose House Fellowship International keeps when you use this website, and what you can do about it.",
  alternates: { canonical: "/privacy" },
};

/** The privacy policy. Its words are in content/legal.ts. */
export default function PrivacyPage() {
  return <LegalPageView page={privacy} />;
}
