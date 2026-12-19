import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export const proxy = auth((req) => {
  const isLoggedIn = Boolean(req.auth?.user);
  const { pathname } = req.nextUrl;

  const isAuthPage = ["/login", "/register", "/forgot-password", "/reset-password"].includes(pathname);
  const isPublicPage = ["/", "/pricing", "/offline", "/verify-email"].includes(pathname);
  const isApiRoute = pathname.startsWith("/api");
  const isOnboardingPage = pathname.startsWith("/onboarding");

  const isExcludedApi =
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/health") ||
    pathname.startsWith("/api/webhooks") ||
    pathname.startsWith("/api/cron");

  if (isExcludedApi) {
    return NextResponse.next();
  }

  if (!isLoggedIn) {
    if (!isAuthPage && !isPublicPage && !isApiRoute) {
      const loginUrl = new URL("/login", req.nextUrl);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  const onboardingCompleted = req.auth?.user?.onboardingCompleted;

  if (isAuthPage || pathname === "/") {
    const redirectPath = onboardingCompleted ? "/journal" : "/onboarding";
    return NextResponse.redirect(new URL(redirectPath, req.nextUrl));
  }

  if (!onboardingCompleted && !isOnboardingPage && !isApiRoute && !isPublicPage) {
    return NextResponse.redirect(new URL("/onboarding", req.nextUrl));
  }

  if (onboardingCompleted && isOnboardingPage) {
    return NextResponse.redirect(new URL("/journal", req.nextUrl));
  }

  return NextResponse.next();
});

export default proxy;

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|_vercel|favicon.ico|icon.svg|logo.svg|logo-mark.svg|og-image.png|manifest.webmanifest|sw.js|offline|illustrations|public|images|fonts|icons|api/health|api/webhooks|api/cron|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|webmanifest)$).*)",
  ],
};
