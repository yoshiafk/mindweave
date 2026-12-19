import type { JWT } from "next-auth/jwt";

export const SESSION_SYNC_INTERVAL_MS = 30_000;

export interface SessionSyncUserRecord {
  name: string;
  isActive: boolean;
  isVerified: boolean;
  onboardingCompleted: boolean;
  subscriptionTier: string;
  role: {
    name: string;
    permissions: { permission: { name: string } }[];
  };
}

export type SessionUserLoader = (
  userId: number
) => Promise<SessionSyncUserRecord | null>;

export function shouldSyncToken(
  token: { id?: string; syncedAt?: number },
  force = false,
  now = Date.now()
): boolean {
  if (!token.id) return false;
  if (force) return true;
  if (typeof token.syncedAt !== "number") return true;
  return now - token.syncedAt >= SESSION_SYNC_INTERVAL_MS;
}

export async function syncTokenWithDb(
  token: JWT,
  loadUser: SessionUserLoader,
  options: { force?: boolean; now?: number } = {}
): Promise<JWT | null> {
  const now = options.now ?? Date.now();
  if (!shouldSyncToken(token, options.force, now)) {
    return token;
  }

  const userId = parseInt(String(token.id), 10);
  if (Number.isNaN(userId)) {
    return null;
  }

  try {
    const dbUser = await loadUser(userId);
    if (!dbUser || !dbUser.isActive) {
      return null;
    }

    return {
      ...token,
      name: dbUser.name,
      role: dbUser.role.name,
      subscriptionTier: dbUser.subscriptionTier,
      permissions: dbUser.role.permissions.map((rp) => rp.permission.name),
      isVerified: dbUser.isVerified,
      onboardingCompleted: dbUser.onboardingCompleted,
      syncedAt: now,
    };
  } catch (error) {
    console.error("Session DB sync failed; retaining existing token:", error);
    return token;
  }
}
