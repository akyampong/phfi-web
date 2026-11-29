import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Check, Mail } from "lucide-react";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { ThemeSwitch } from "@/components/layout/theme-switch";
import { Avatar } from "@/components/ui/avatar";
import { buttonSecondary } from "@/components/ui/styles";
import { googleEnabled } from "@/lib/auth";
import { getLinkedProviders, signedInUser } from "../data";
import { DeleteAccount } from "../delete-account";
import { ProfileForm } from "../profile-form";
import { ListSkeleton } from "../skeletons";
import { ConnectGoogle, GoogleMark } from "./connect-google";

export const metadata: Metadata = { title: "Settings" };

/** Their name and picture, how they sign in, how the site looks, signing out and deleting the account. */
export default function SettingsPage() {
  return (
    <Suspense fallback={<ListSkeleton rows={4} />}>
      <Settings />
    </Suspense>
  );
}

async function Settings() {
  const user = await signedInUser();
  if (!user) return null;
  const linked = await getLinkedProviders(user.id);
  const google = linked.has("google");

  return (
    <div className="flex flex-col gap-14 md:gap-16">
      <Row title="Profile" text="Your name is how our team knows you, on prayer requests and messages you send.">
        <div className="flex items-center gap-4">
          <Avatar id={user.id} image={user.image} size={52} />
          <p className="max-w-[40ch] text-sm leading-relaxed text-muted">
            {user.image ? "Your picture comes from your Google account." : "Your picture is a pattern made just for you. Sign in with Google to use your photo instead."}
          </p>
        </div>
        <div className="mt-7">
          <ProfileForm name={user.name?.trim() ?? ""} />
        </div>
      </Row>

      <Row title="Signing in" text="No passwords: sign in with a code sent to your email, or with Google.">
        <ul className="flex max-w-[30rem] flex-col gap-3">
          <Method icon={<Mail aria-hidden className="size-[1.125rem]" />} name="Email code" detail={user.email}>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-ink">
              <Check aria-hidden className="size-4" strokeWidth={2.5} />
              On
            </span>
          </Method>
          {(googleEnabled || google) && (
            <Method icon={<GoogleMark />} name="Google" detail={google ? "Connected" : "Sign in with your Google account too"}>
              {google ? (
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-ink">
                  <Check aria-hidden className="size-4" strokeWidth={2.5} />
                  On
                </span>
              ) : (
                <ConnectGoogle />
              )}
            </Method>
          )}
        </ul>
      </Row>

      <Row title="Appearance" text="Light, dark, or follow your device. Remembered on this device.">
        <ThemeSwitch tone="page" label={false} />
      </Row>

      <Row title="Sign out" text={`You’re signed in as ${user.email}.`}>
        <SignOutButton className={`${buttonSecondary} cursor-pointer`} />
      </Row>

      <Row title="Delete account" text="Removes your account and everything saved with it. This can’t be undone.">
        <DeleteAccount />
      </Row>
    </div>
  );
}

/** One setting: its name and a line about it on the left (above, on phones), the control on the right. */
function Row({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="grid gap-5 md:grid-cols-[17rem_minmax(0,1fr)] md:gap-12 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div>
        <h2 className="text-[1.0625rem] font-semibold text-ink">{title}</h2>
        <p className="mt-1.5 max-w-[36ch] text-[0.95rem] leading-relaxed text-muted">{text}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}

function Method({ icon, name, detail, children }: { icon: ReactNode; name: string; detail: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-4 rounded-squircle-sm bg-canvas px-5 py-4">
      <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-paper text-ink shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[0.95rem] font-semibold text-ink">{name}</span>
        <span className="block truncate text-sm text-muted">{detail}</span>
      </span>
      {children}
    </li>
  );
}
