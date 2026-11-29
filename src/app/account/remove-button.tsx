"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { clearProgress, setSaved } from "./actions";

/**
 * A small × over a card's picture: takes it off "Continue watching", or out of Saved. Shows on
 * hover (always on touch screens, which have no hover), then the list refreshes without it.
 */
export function RemoveButton({ what, kind, slug, title }: { what: "progress" | "saved"; kind?: "message" | "article"; slug: string; title: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={what === "progress" ? `Remove ${title} from Continue watching` : `Remove ${title} from Saved`}
      title={what === "progress" ? "Remove from Continue watching" : "Remove from Saved"}
      onClick={() =>
        startTransition(async () => {
          if (what === "progress") await clearProgress(slug);
          else await setSaved(kind ?? "message", slug, false);
          router.refresh();
        })
      }
      className="absolute right-2.5 top-2.5 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-md transition-[opacity,background-color] duration-200 hover:bg-black/75 focus-visible:opacity-100 group-hover/card:opacity-100 disabled:opacity-50 [@media(hover:none)]:opacity-100"
    >
      <X aria-hidden className="size-4" />
    </button>
  );
}
