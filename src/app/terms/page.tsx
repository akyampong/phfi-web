import type { Metadata } from "next";
import { LegalPageView } from "@/components/legal/legal-page";
import { terms } from "@/content/legal";

export const metadata: Metadata = {
  title: "Terms",
  description: "The terms for using the Purpose House Fellowship International website.",
  alternates: { canonical: "/terms" },
};

/** The terms of use. Their words are in content/legal.ts. */
export default function TermsPage() {
  return <LegalPageView page={terms} />;
}
