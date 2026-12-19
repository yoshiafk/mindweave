import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import type { Permission } from "@/config/permissions";

/**
 * Get the current authenticated user from the server session.
 * Role, tier and permissions are re-read from the database so upgrades and
 * downgrades apply immediately instead of waiting for the JWT to be reissued.
 * Use in Server Components, API routes, and Server Actions.
 */
export async function getCurrentUser() {
  const session = await auth();
  const sessionUser = session?.user;
  if (!sessionUser) return null;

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
export async function requireAuth(requiredPermissions?: Permission[]) {
  const user = await getCurrentUser();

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
