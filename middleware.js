import { hasCookie } from "cookies-next";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export function middleware(request) {
  let isAuthenticated = false;

  // Check if connected
  if (hasCookie("__Secure-next-auth.session-token", { cookies })) {
    isAuthenticated = true;
  }

  // Check if isAuthenticated
  if (!isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/"],
};
