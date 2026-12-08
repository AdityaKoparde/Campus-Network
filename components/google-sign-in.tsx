"use client";

import { useState } from "react";
import { buttonStyles } from "@/components/ui/button";
import { rememberNextPath } from "@/lib/next-path";
import { createClient } from "@/lib/supabase/client";

/**
 * "Continue with Google", as a full-page redirect through Supabase Auth.
 *
 * Google's One Tap prompt lives in an iframe of its own and goes blank in
 * webviews, in-app browsers and on any origin missing from the client's
 * authorized list — which is exactly the browser a student opens a link from
 * mail in. A redirect has none of those failure modes: Google -> Supabase ->
 * `/auth/callback` -> session cookie -> back to the page they started on.
 *
 * The Google client ID and secret live only in Supabase; the browser never
 * needs them.
 */
export function GoogleSignIn({ next }: { next?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = async () => {
    setBusy(true);
    setError(null);
    rememberNextPath(next);
    try {
      const { error: authError } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: { prompt: "select_account" },
        },
      });
      if (authError) throw authError;
      // Success means the browser is already navigating to Google. The button
      // stays disabled so a second click cannot start a second flow.
    } catch (thrown) {
      setBusy(false);
      setError(
        thrown instanceof Error
          ? thrown.message
          : "Google sign-in could not start. Use the email link instead.",
      );
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => void start()}
        disabled={busy}
        className={buttonStyles({ variant: "outline", size: "lg", className: "w-full" })}
      >
        {busy ? "opening Google…" : "Continue with Google"}
      </button>
      {error ? (
        <p className="mt-3 border-l-2 border-riso-red pl-3 font-mono text-[13px] uppercase leading-relaxed tracking-[0.08em] text-riso-red">
          {error}
        </p>
      ) : null}
      <p className="mt-2.5 text-center font-mono text-[12.5px] uppercase leading-relaxed tracking-[0.09em] text-ink-faint">
        Only your name and email address are shared.
      </p>
    </div>
  );
}
