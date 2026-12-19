import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import type { Permission } from "@/config/permissions";

/**
 * Get the current authenticated user from the server session.
 * By default trusts the session (which syncs from Prisma every 30s in auth.ts)
 * to avoid a redundant 4-table JOIN on every API request. Pass `{ fresh: true }`
 * on billing or admin endpoints that must read live database permissions.
 */
export async function getCurrentUser(options?: { fresh?: boolean }) {
  const session = await auth();
  const sessionUser = session?.user;
  if (!sessionUser) return null;

  if (!options?.fresh) {
    return sessionUser;
  }

  const id = parseInt(sessionUser.id, 10);
  if (Number.isNaN(id)) return sessionUser;

  try {
    const fresh = await prisma.user.findUnique({
      where: { id },
      select: {
        isActive: true,
        subscriptionTier: true,
        role: {
          select: {
            name: true,
            permissions: { select: { permission: { select: { name: true } } } },
          },
        },
      },
    });
    if (!fresh || !fresh.isActive) return null;

    return {
      ...sessionUser,
      role: fresh.role.name,
      subscriptionTier: fresh.subscriptionTier,
      permissions: fresh.role.permissions.map((rp) => rp.permission.name),
    };
  } catch (error) {
    console.error("getCurrentUser refresh failed, using session values:", error);
    return sessionUser;
  }
}

/**
 * Check if a user has a specific permission.
 */
export function hasPermission(
  userPermissions: string[],
  required: Permission
): boolean {
  return userPermissions.includes(required);
}

/**
 * Check if a user has ALL required permissions.
 */
export function hasAllPermissions(
  userPermissions: string[],
  required: Permission[]
): boolean {
  return required.every((p) => userPermissions.includes(p));
}

/**
 * API route guard — returns the user or an error response.
 * Usage in route handlers:
 * ```ts
 * const result = await requireAuth();
 * if ("error" in result) return result.error;
 * const { user } = result;
 * ```
 */
export async function requireAuth(
  requiredPermissions?: Permission[],
  options?: { fresh?: boolean }
) {
  const user = await getCurrentUser(options);

  if (!user) {
    return {
      error: NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      ),
    };
  }

  if (
    requiredPermissions &&
    !hasAllPermissions(user.permissions, requiredPermissions)
  ) {
    return {
      error: NextResponse.json(
        {
          success: false,
          message: "Insufficient permissions",
          required: requiredPermissions,
        },
        { status: 403 }
      ),
    };
  }

  return { user };
}
