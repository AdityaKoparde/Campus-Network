import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Sheet, Stamp } from "@/components/paper";
import { buttonStyles } from "@/components/ui/button";
import { decideAuthorization } from "./actions";

export const metadata = {
  title: "Authorize an app — Campus Network",
  robots: { index: false, follow: false },
};

const SCOPE_COPY: Record<string, string> = {
  openid: "Confirm who you are",
  email: "Read your email address",
  profile: "Read your name and profile details",
  phone: "Read your phone number",
  offline_access: "Stay signed in after you close this page",
};

type SearchParams = { authorization_id?: string; failed?: string };

function Notice({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto w-full max-w-xl px-5 py-14">
      <Stamp tone="red" tilt={-2}>
        oauth
      </Stamp>
      <h1 className="mt-4 font-display text-[clamp(2rem,6vw,2.8rem)] leading-[0.98] text-ink">
        {title}
      </h1>
      <p className="mt-3 text-[18px] leading-relaxed text-ink-soft">{body}</p>
    </div>
  );
}

export default async function ConsentPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { authorization_id: authorizationId, failed } = await searchParams;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return (
      <Notice
        title="This board has no auth server"
        body="Authorization requests need a configured Supabase project. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY and try again."
      />
    );
  }

  if (!authorizationId) {
    return (
      <Notice
        title="That link is incomplete"
        body="The authorization request did not include an authorization_id. Start again from the app that sent you here."
      />
    );
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        // A server component cannot write cookies; middleware already refreshes
        // the session, so a failed write here is harmless.
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          /* ignored on purpose */
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const back = `/oauth/consent?authorization_id=${encodeURIComponent(authorizationId)}`;
    redirect(`/signin?next=${encodeURIComponent(back)}`);
  }

  const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);

  if (error || !data) {
    return (
      <Notice
        title="That request has expired"
        body={error?.message ?? "Supabase Auth did not recognise the authorization_id. Start again from the app that sent you here."}
      />
    );
  }

  // Already answered: Auth hands back a complete redirect URL.
  if (!("authorization_id" in data)) redirect(data.redirect_url);

  const scopes = data.scope.split(/\s+/).filter(Boolean);
  const appName = data.client.name;

  return (
    <div className="mx-auto w-full max-w-xl px-5 py-12 sm:py-16">
      <Stamp tone="indigo" tilt={-2}>
        authorize
      </Stamp>
      <h1 className="mt-4 font-display text-[clamp(2.1rem,6vw,3.1rem)] leading-[0.95] text-ink">
        Let {appName} in?
      </h1>
      <p className="mt-3 max-w-[52ch] text-[18px] leading-relaxed text-ink-soft">
        <span className="font-semibold text-ink">{appName}</span> is a third-party app asking to use
        your Campus Network account. Nothing is shared until you approve, and you can revoke it later
        from your account settings.
      </p>

      <Sheet className="mt-7 border-2 border-ink px-4 py-5 sm:px-6">
        <dl className="divide-y divide-ink/15">
          <div className="flex items-baseline justify-between gap-4 pb-3">
            <dt className="font-mono text-[13px] uppercase tracking-[0.1em] text-ink-faint">app</dt>
            <dd className="text-right text-[17px] font-semibold text-ink">{appName}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt className="font-mono text-[13px] uppercase tracking-[0.1em] text-ink-faint">
              your account
            </dt>
            <dd className="break-all text-right text-[17px] text-ink">{data.user.email}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt className="font-mono text-[13px] uppercase tracking-[0.1em] text-ink-faint">
              sends you back to
            </dt>
            <dd className="break-all text-right font-mono text-[14px] text-ink-soft">
              {data.redirect_uri}
            </dd>
          </div>
        </dl>

        <h2 className="mt-5 border-t-2 border-ink pt-4 font-display text-[24px] leading-none text-ink">
          It will be able to
        </h2>
        {scopes.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {scopes.map((scope) => (
              <li key={scope} className="flex gap-3 text-[17px] leading-relaxed text-ink-soft">
                <span aria-hidden className="mt-2 block h-2.5 w-2.5 shrink-0 bg-ink" />
                <span>{SCOPE_COPY[scope] ?? scope}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-[17px] leading-relaxed text-ink-soft">
            Nothing beyond confirming that you signed in.
          </p>
        )}

        {failed ? (
          <p className="mt-4 border-l-2 border-riso-red pl-3 font-mono text-[13.5px] uppercase leading-relaxed tracking-[0.08em] text-riso-red">
            That decision did not go through. Try once more, or deny the request.
          </p>
        ) : null}

        <form action={decideAuthorization} className="mt-6 flex flex-wrap gap-3">
          <input type="hidden" name="authorization_id" value={authorizationId} />
          <button type="submit" name="decision" value="approve" className={buttonStyles({ size: "lg" })}>
            Approve
          </button>
          <button
            type="submit"
            name="decision"
            value="deny"
            className={buttonStyles({ variant: "outline", size: "lg" })}
          >
            Deny
          </button>
        </form>

        <p className="mt-5 border-t border-dashed border-ink/25 pt-3 font-mono text-[13px] uppercase leading-relaxed tracking-[0.09em] text-ink-faint">
          You are signed in as {data.user.email}. Approval is recorded by Supabase Auth, not by this
          page.
        </p>
      </Sheet>
    </div>
  );
}
