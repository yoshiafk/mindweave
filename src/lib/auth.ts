import NextAuth from "next-auth";
import { after } from "next/server";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { checkLoginRateLimit } from "@/lib/rate-limit";
import { authConfig } from "./auth.config";
import { syncTokenWithDb } from "./session-sync";

async function loadSessionUser(userId: number) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      isActive: true,
      isVerified: true,
      onboardingCompleted: true,
      subscriptionTier: true,
      role: {
        select: {
          name: true,
          permissions: {
            select: {
              permission: { select: { name: true } },
            },
          },
        },
      },
    },
  });
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async jwt(params) {
      const baseToken = await authConfig.callbacks.jwt(params);
      if (params.user) {
        baseToken.syncedAt = Date.now();
        return baseToken;
      }

      return syncTokenWithDb(baseToken, loadSessionUser, {
        force: params.trigger === "update",
      });
    },
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = (credentials.email as string).trim().toLowerCase();
        const password = credentials.password as string;

        const rl = await checkLoginRateLimit(`login:${email}`);
        if (rl && !rl.success) {
          await logAudit({
            action: "login_attempt",
            resourceType: "user",
            ipAddress: "unknown",
            status: "failed",
            errorMessage: "Rate limit exceeded",
          });
          return null;
        }

        // Find user with role and permissions
        const user = await prisma.user.findUnique({
          where: { email },
          include: {
            role: {
              include: {
                permissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        });

        if (!user || !user.isActive) {
          await logAudit({
            action: "login_attempt",
            resourceType: "user",
            ipAddress: "unknown",
            status: "failed",
            errorMessage: user ? "Account inactive" : "User not found",
          });
          return null;
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
          await logAudit({
            userId: user.id,
            action: "login_attempt",
            resourceType: "user",
            resourceId: user.id,
            status: "failed",
            errorMessage: "Invalid password",
          });
          return null;
        }

        // Extract permission names
        const permissions = user.role.permissions.map(
          (rp) => rp.permission.name
        );

        // Defer last-login update and audit log so sign-in returns immediately
        const recordLogin = async () => {
          await Promise.all([
            prisma.user.update({
              where: { id: user.id },
              data: { lastLogin: new Date() },
            }),
            logAudit({
              userId: user.id,
              action: "login",
              resourceType: "user",
              resourceId: user.id,
              status: "success",
            }),
          ]);
        };
        try {
          after(recordLogin);
        } catch {
          void recordLogin();
        }

        return {
          id: String(user.id),
          email: user.email,
          name: user.name,
          role: user.role.name,
          subscriptionTier: user.subscriptionTier,
          permissions,
          isVerified: user.isVerified,
          onboardingCompleted: user.onboardingCompleted,
        };
      },
    }),
  ],
});

