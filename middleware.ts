import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Demo mode: nothing to refresh, the board lives in the browser.
  if (!url || !key) return NextResponse.next({ request });

  // Collect the refreshed cookies on the request first, then build one response
  // from it. Rebuilding the response inside `setAll` drops every earlier batch,
  // and building it before the cookies are written stops them reaching the
  // server components rendering this same navigation.
  let refreshed: { name: string; value: string; options: CookieOptions }[] = [];

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        refreshed = refreshed.concat(cookiesToSet);
      },
    },
  });

  // Touching the user refreshes an expiring session cookie.
  await supabase.auth.getUser();

  const response = NextResponse.next({ request });
  refreshed.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
