"use client";

import { useRouter } from "next/navigation";
import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/**
 * Google One Tap.
 *
 * Google hands the browser a signed ID token; Supabase Auth trades it for a
 * session with `signInWithIdToken`. No redirect, no password, no email round
 * trip — the student is signed in before they leave the page.
 *
 * Nonce: Google gets the SHA-256 hex of a random value, Supabase gets the raw
 * value, and Auth checks that the hash inside the token matches. Both have to
 * come from the same string or the exchange is rejected.
 */

type CredentialResponse = { credential?: string };

type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: CredentialResponse) => void;
        nonce?: string;
        auto_select?: boolean;
        cancel_on_tap_outside?: boolean;
        use_fedcm_for_prompt?: boolean;
      }) => void;
      prompt: () => void;
      renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

async function sha256Hex(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function createNonce() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const raw = Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return { raw, hashed: await sha256Hex(raw) };
}

export function GoogleOneTap({ clientId, next }: { clientId: string; next?: string }) {
  const router = useRouter();
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const started = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initialize = useCallback(async () => {
    const google = window.google;
    if (!google || started.current || !buttonRef.current) return;
    started.current = true;

    const { raw, hashed } = await createNonce();

    google.accounts.id.initialize({
      client_id: clientId,
      nonce: hashed,
      auto_select: false,
      cancel_on_tap_outside: true,
      use_fedcm_for_prompt: true,
      callback: async (response) => {
        if (!response.credential) {
          setError("Google did not return a token. Try again, or use the email link.");
          return;
        }
        setBusy(true);
        setError(null);
        try {
          const { error: authError } = await createClient().auth.signInWithIdToken({
            provider: "google",
            token: response.credential,
            nonce: raw,
          });
          if (authError) throw authError;
          router.push(next ?? "/signin");
          router.refresh();
        } catch (thrown) {
          setBusy(false);
          setError(
            thrown instanceof Error
              ? thrown.message
              : "Google sign-in failed. Try again, or use the email link.",
          );
        }
      },
    });

    // One Tap can be suppressed by the browser (no Google session, too many
    // prompts, privacy settings), so the official button is always rendered.
    google.accounts.id.renderButton(buttonRef.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      logo_alignment: "left",
      width: 320,
    });

    google.accounts.id.prompt();
  }, [clientId, next, router]);

  // `next/script` only fires onReady the first time the file loads; after a
  // client-side navigation the library is already on the page.
  useEffect(() => {
    if (window.google) void initialize();
  }, [initialize]);

  return (
    <div>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => {
          void initialize();
        }}
      />
      <div ref={buttonRef} className="flex min-h-11 justify-center" />
      {busy ? (
        <p className="mt-2 text-center font-mono text-[13px] uppercase tracking-[0.09em] text-ink-faint">
          opening your card…
        </p>
      ) : null}
      {error ? (
        <p className="mt-2 border-l-2 border-riso-red pl-3 font-mono text-[13px] uppercase leading-relaxed tracking-[0.08em] text-riso-red">
          {error}
        </p>
      ) : null}
      <p className="mt-2 text-center font-mono text-[12.5px] uppercase leading-relaxed tracking-[0.09em] text-ink-faint">
        Only your name and email address are shared.
      </p>
    </div>
  );
}
