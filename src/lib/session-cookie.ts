import type { NextResponse } from "next/server";
import { encode } from "next-auth/jwt";

export interface SessionTokenPayload {
  id: string;
  email: string;
  name: string;
  role: string;
  subscriptionTier: string;
  permissions: string[];
  isVerified: boolean;
  onboardingCompleted: boolean;
  syncedAt?: number;
}

export interface MintedSessionCookie {
  name: string;
  value: string;
  secure: boolean;
  maxAge: number;
}

const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

/**
 * Mints a NextAuth v5 JWT session cookie matching the host's cookie security prefix
 * so API routes can establish or refresh auth state without an extra client round-trip.
 */
export async function mintSessionCookie(
  req: Request,
  payload: SessionTokenPayload
): Promise<MintedSessionCookie | null> {
  const authSecret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;
  if (!authSecret) return null;

  const configuredUrl = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL;
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const useSecureCookies = configuredUrl
    ? configuredUrl.startsWith("https://")
    : forwardedProto === "https" || req.url.startsWith("https://");
  const cookieName = useSecureCookies
    ? "__Secure-authjs.session-token"
    : "authjs.session-token";

  const value = await encode({
    secret: authSecret,
    salt: cookieName,
    maxAge: SESSION_MAX_AGE_SECONDS,
    token: {
      sub: payload.id,
      id: payload.id,
      email: payload.email,
      name: payload.name,
      role: payload.role,
      subscriptionTier: payload.subscriptionTier,
      permissions: payload.permissions,
      isVerified: payload.isVerified,
      onboardingCompleted: payload.onboardingCompleted,
      syncedAt: payload.syncedAt ?? Date.now(),
    },
  });

  return {
    name: cookieName,
    value,
    secure: useSecureCookies,
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

/**
 * Attaches a minted NextAuth session cookie onto a NextResponse with safe attributes.
 */
export function applySessionCookie(
  response: NextResponse,
  cookie: MintedSessionCookie | null
): void {
  if (!cookie) return;
  response.cookies.set(cookie.name, cookie.value, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: cookie.secure,
    maxAge: cookie.maxAge,
  });
}
