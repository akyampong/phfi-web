"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { actionButton } from "@/components/ui/styles";
export { GoogleMark } from "@/components/auth/google-mark";

/** Adds Google as a way in to this account: off to Google, then back to settings. */
export function ConnectGoogle() {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        setFailed(false);
        const { error } = await authClient.linkSocial({ provider: "google", callbackURL: "/account/settings" });
        if (error) {
          setPending(false);
          setFailed(true);
        }
      }}
      className={`${actionButton} shrink-0 disabled:opacity-60`}
    >
      {pending ? "Connecting…" : failed ? "Try again" : "Connect"}
    </button>
  );
}
