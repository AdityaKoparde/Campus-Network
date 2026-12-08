"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GoogleSignIn } from "@/components/google-sign-in";
import { ProfileForm } from "@/components/profile-form";
import { Avatar, Sheet, Stamp } from "@/components/paper";
import { Button, buttonStyles } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/store";
import { shortCollege } from "@/lib/utils";

const SIGNIN_ERRORS: Record<string, string> = {
  link: "That link was already used, has expired, or was opened in a different browser. Ask for a fresh one — or continue with Google.",
  oauth: "Google sign-in stopped before it finished. Try once more.",
};

export default function SignInPage() {
  const router = useRouter();
  const { mode, ready, me, needsProfile, sessionEmail, students, signInDemo, sendMagicLink, signOut } =
    useStore();

  const [email, setEmail] = useState("");
  const [linkState, setLinkState] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  // Where to go after signing in, handed over by pages that need a session —
  // the OAuth consent screen, mostly. Same-site paths only.
  const [nextPath, setNextPath] = useState<string | null>(null);
  // Explains a link that came back without a session instead of silently
  // showing the same sign-in form again.
  const [signInError, setSignInError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("next");
    if (raw && raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\")) {
      setNextPath(raw);
    }
    setSignInError(SIGNIN_ERRORS[params.get("error") ?? ""] ?? null);
  }, []);

  useEffect(() => {
    if (!me || !nextPath) return;
    if (`${window.location.pathname}${window.location.search}` === nextPath) return;
    router.replace(nextPath);
  }, [me, nextPath, router]);

  const requestLink = async () => {
    setBusy(true);
    const result = await sendMagicLink(email, nextPath ?? undefined);
    setLinkState(result);
    setBusy(false);
  };

  if (!ready) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 py-14">
        <p className="font-mono text-[15px] uppercase tracking-[0.14em] text-ink-faint">
          opening the door…
        </p>
      </div>
    );
  }

  if (me) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-16">
        <Stamp tone="indigo" tilt={-1.5}>
          you are in
        </Stamp>
        <h1 className="mt-4 break-all font-display text-[clamp(1.9rem,7vw,2.9rem)] leading-none text-ink">
          @{me.handle}
        </h1>
        <p className="mt-3 text-[18.5px] leading-relaxed text-ink-soft">
          Signed in as {me.name} · {shortCollege(me.college)}.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/dashboard" className={buttonStyles({ size: "lg" })}>
            Open your desk
          </Link>
          <Link href="/browse" className={buttonStyles({ variant: "outline", size: "lg" })}>
            Read the board
          </Link>
          <Button
            variant="quiet"
            onClick={() => {
              void signOut();
              router.push("/");
            }}
          >
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  if (needsProfile) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-12">
        <Stamp tone="red" tilt={-2}>
          one last step
        </Stamp>
        <h1 className="mt-4 font-display text-[clamp(1.9rem,6vw,2.75rem)] leading-[1.05] text-ink">
          You are verified. Now the card.
        </h1>
        <p className="mt-3 max-w-[52ch] text-[18.5px] leading-relaxed text-ink-soft">
          Signed in as <span className="font-mono text-[17px]">{sessionEmail}</span>. Pick a handle, your
          college and the subjects you can actually help with.
        </p>
        <div className="mt-6">
          <ProfileForm />
        </div>
      </div>
    );
  }

  // Demo mode with at least one card already made in this browser: offer them,
  // plus the form. There is no seeded classmate to step into.
  const localCards = mode === "demo" ? students : [];

  if (mode === "demo" && localCards.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16">
        <Stamp tone="red" tilt={-2}>
          start here
        </Stamp>
        <h1 className="mt-4 font-display text-[clamp(2.6rem,7vw,4rem)] leading-[0.95] text-ink">
          Put a name on it
        </h1>
        <p className="mt-4 max-w-[56ch] text-[18.5px] leading-relaxed text-ink-soft">
          Pick a handle, your college and the subjects you can help with. Your card is the only thing a
          classmate sees before they raise a hand.
        </p>
        <div className="mt-8">
          <ProfileForm />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:py-16">
      <div className="max-w-2xl">
        <Stamp tone="red" tilt={-2}>
          sign in
        </Stamp>
        <h1 className="mt-4 font-display text-[clamp(2.6rem,7vw,4rem)] leading-[0.95] text-ink">
          Sign in and put a name on it
        </h1>
        <p className="mt-4 max-w-[54ch] text-[18.5px] leading-relaxed text-ink-soft">
          No passwords, no college ID upload. Your campus card is the only thing a classmate sees
          before they raise a hand.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div>
          {mode === "demo" ? (
            <>
              <div className="flex items-baseline justify-between gap-3 border-b-2 border-ink pb-2">
                <h2 className="font-display text-[29px] leading-none text-ink">Continue as</h2>
              </div>
              <ul className="mt-3 divide-y divide-ink/15 border-2 border-ink/15">
                {localCards.map((student) => (
                  <li key={student.id}>
                    <button
                      type="button"
                      onClick={() => {
                        signInDemo(student.handle);
                        router.push("/browse");
                      }}
                      className="flex w-full items-center gap-3.5 px-4 py-4 text-left hover:bg-paper-2"
                    >
                      <Avatar name={student.name} handle={student.handle} size="md" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[25px] leading-none text-ink">
                          {student.name}
                        </span>
                        <span className="mt-1.5 block font-mono text-[14px] uppercase tracking-[0.08em] text-ink-soft">
                          @{student.handle} · {shortCollege(student.college)}
                        </span>
                      </span>
                      <span aria-hidden className="text-[19.5px] text-ink-soft">
                        →
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <Sheet className="border-2 border-ink px-4 py-5 sm:px-6">
              {signInError ? (
                <p className="mb-4 border-l-2 border-riso-red pl-3 font-mono text-[13.5px] uppercase leading-relaxed tracking-[0.08em] text-riso-red">
                  {signInError}
                </p>
              ) : null}

              <div className="mb-5 border-b border-dashed border-ink/25 pb-5">
                <GoogleSignIn next={nextPath ?? undefined} />
                <p className="mt-3 text-center font-mono text-[13px] uppercase tracking-[0.09em] text-ink-faint">
                  or use your college email
                </p>
              </div>

              <h2 className="font-display text-[29px] leading-none text-ink">Email me a link</h2>
              <p className="mt-2 max-w-[46ch] text-[17.5px] leading-relaxed text-ink-soft">
                Use the address you actually check. The link signs you in — there is no password to
                forget the night before a submission.
              </p>

              <Field label="college email" htmlFor="email" className="mt-4">
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@college.edu"
                  autoComplete="email"
                  maxLength={160}
                />
              </Field>

              <Button
                className="mt-4"
                onClick={() => void requestLink()}
                disabled={busy || !email.includes("@")}
              >
                {busy ? "sending…" : "Send the link"}
              </Button>

              {linkState ? (
                <p
                  className={
                    linkState.ok
                      ? "mt-4 border-l-2 border-indigo pl-3 font-mono text-[14px] uppercase leading-relaxed tracking-[0.08em] text-indigo"
                      : "mt-4 border-l-2 border-riso-red pl-3 font-mono text-[14px] uppercase leading-relaxed tracking-[0.08em] text-riso-red"
                  }
                >
                  {linkState.message}
                </p>
              ) : null}

              <p className="mt-5 border-t border-dashed border-ink/25 pt-3 font-mono text-[13.5px] uppercase leading-relaxed tracking-[0.09em] text-ink-faint">
                Every board is protected by row level security. Students can only read rows and threads
                they belong to.
              </p>
            </Sheet>
          )}
        </div>

        <div>{mode === "demo" ? <ProfileForm /> : <div />}</div>
      </div>
    </div>
  );
}
