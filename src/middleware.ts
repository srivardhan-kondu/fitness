import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";

/**
 * Gate every /admin route except the login page itself. Running this as
 * middleware means an unauthenticated request never reaches a component that
 * could query a lead — the check can't be forgotten on a new page.
 */
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (pathname === "/admin/login") return NextResponse.next();

  const authed = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (authed) return NextResponse.next();

  const login = req.nextUrl.clone();
  login.pathname = "/admin/login";
  login.search = "";
  if (pathname !== "/admin") {
    login.searchParams.set("next", pathname + search);
  }

  const res = NextResponse.redirect(login);
  res.cookies.delete(SESSION_COOKIE);
  return res;
}

export const config = {
  matcher: ["/admin/:path*"],
};
