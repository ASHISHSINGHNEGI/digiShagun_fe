import { NextResponse, type NextRequest } from "next/server";

// Fast redirect to sign-in when there's no session cookie at all.
// (The backend still verifies the session on every API call.)
export function proxy(req: NextRequest) {
  if (!req.cookies.has("ds_session")) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/invite/:path*"],
};
