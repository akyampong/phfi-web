"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { buttonPrimary } from "@/components/ui/styles";
import { authClient } from "@/lib/auth-client";

const input =
  "h-12 w-full rounded-squircle-xs border border-rule bg-paper px-4 text-[1rem] text-ink transition-colors placeholder:text-muted/70 focus:border-ink focus:outline-none";

/** Their name, with Save appearing beside it once it's changed. */
export function ProfileForm({ name }: { name: string }) {
  const router = useRouter();
  const [value, setValue] = useState(name);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const changed = value.trim() !== name && value.trim().length > 0;

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!changed) return;
    setState("saving");
    const { error } = await authClient.updateUser({ name: value.trim().replace(/\s+/g, " ").slice(0, 80) });
    if (error) return setState("error");
    setState("saved");
    router.refresh();
  }

  return (
    <form onSubmit={save} className="max-w-[30rem]">
      <label htmlFor="account-name" className="text-sm font-semibold text-ink">
        Name
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="account-name"
          name="name"
          autoComplete="name"
          maxLength={80}
          value={value}
          placeholder="Your name"
          onChange={(e) => {
            setValue(e.target.value);
            setState("idle");
          }}
          className={input}
        />
        <button type="submit" disabled={!changed || state === "saving"} className={`${buttonPrimary} h-12 shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40`}>
          {state === "saving" ? "Saving…" : "Save"}
        </button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-sm text-muted">
        {state === "saved" && "Saved."}
        {state === "error" && <span className="font-medium text-live">That didn’t save. Try again in a moment.</span>}
      </p>
    </form>
  );
}
