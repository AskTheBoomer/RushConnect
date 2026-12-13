import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { adminLoginPath } from "@/lib/admin-login-path";

// Runs before page requests (Next.js 16 calls this "proxy"; older versions
// called it "middleware").
//  - Shows the owner login page at its private address (ADMIN_LOGIN_PATH,
//    see src/lib/admin-login-path.ts). /login itself shows "page not found"
//    while the login is hidden.
//  - Logged-out visitors to /admin get "page not found", so nothing hints
//    that a portal exists.
//  - Logged-in users who open the login page go straight to /admin.
//  - Refreshes the Supabase login session cookie if it is about to expire.
// Every portal page and Server Function checks again on the server, so this
// is the first gate, not the only one.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const loginPath = adminLoginPath();
  const hidden = loginPath !== "/login";

  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const isLogin = pathname === loginPath;

  // The real login route, opened directly while the login is hidden.
  if (hidden && pathname === "/login") {
    return notFound(request);
  }

  // Every other page is public and needs no login check.
  if (!isAdmin && !isLogin) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );

  // getClaims verifies the login token and refreshes an expiring session.
  // With asymmetric signing keys it checks the token locally; otherwise it
  // asks the Supabase Auth server, like getUser.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  if (isAdmin) {
    return user ? response : notFound(request);
  }

  // The login page.
  if (user) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  if (!hidden) {
    return response;
  }

  // Show the login page (src/app/login) at the private address, keeping any
  // refreshed session cookies.
  const rewrite = NextResponse.rewrite(new URL(`/login${search}`, request.url), {
    request,
  });
  response.cookies.getAll().forEach((cookie) => rewrite.cookies.set(cookie));
  return rewrite;
}

// Shows the site's standard "page not found" page with a 404 status.
// No page exists at this address, so Next.js renders its 404 page.
function notFound(request: NextRequest) {
  return NextResponse.rewrite(new URL("/page-not-found", request.url));
}

export const config = {
  // Every page, but not the site's built files, images or icons. The private
  // login address can't be listed here because matchers are fixed when the
  // site is built, and the address is a deploy setting.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|webp|svg|ico|txt|xml)$).*)",
  ],
};
