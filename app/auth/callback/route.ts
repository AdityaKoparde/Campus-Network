import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { NEXT_COOKIE, safeNextPath } from "@/lib/next-path";

/**
 * Finishes a sign-in. Two shapes arrive here:
 *
 * - `?code=…` — Google OAuth (redirect flow) or a PKCE email link. Exchanged
 *   with the code verifier stored by the browser that started the flow.
 * - `?token_hash=…&type=email` — an email link built from `{{ .TokenHash }}`.
 *   Verified with no verifier at all, so it still works when the mail is opened
 *   on a phone after being requested on a laptop. This is the shape the Magic
 *   Link template should send.
 *
 * The session must be written to cookies on the server before any page renders,
 * and every cookie has to land on the *same* response that carries the redirect
 * — a cookie set on one response and a `Location` built on another is how a
 * successful login ends up back at the sign-in screen.
 */
const EMAIL_TYPES = ["email", "magiclink"] as const;

function redirectTo(path: string) {
  return new NextResponse(null, { status: 303, headers: { location: path } });
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") ?? "";

  // A cancelled Google consent, a provider error or an expired link lands here.
  if (url.searchParams.get("error")) return redirectTo("/signin?error=link");

  const next =
    safeNextPath(url.searchParams.get("next")) ??
    safeNextPath(request.cookies.get(NEXT_COOKIE)?.value) ??
    "/signin";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // No project configured: nothing to exchange, land on the board.
  if (!supabaseUrl || !supabaseKey) return redirectTo(next);

  const emailType = EMAIL_TYPES.find((candidate) => candidate === type);
  if (!code && !(tokenHash && emailType)) return redirectTo("/signin?error=link");

  const response = redirectTo(next);
  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(NEXT_COOKIE, "", { path: "/", maxAge: 0 });

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        // Mutate this one response instead of building a new one: the exchange
        // sets more than one cookie, and each rebuild used to drop the previous.
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const failure = redirectTo("/signin?error=link");

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return failure;
  } else {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash as string,
      type: emailType as EmailOtpType,
    });
    if (error) return failure;
  }

  return response;
}
