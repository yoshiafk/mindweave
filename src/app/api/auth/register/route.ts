import { after, NextResponse } from "next/server";
import { encode } from "next-auth/jwt";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { registerSchema } from "@/lib/validators/auth";
import { logAudit } from "@/lib/audit";
import { checkLoginRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/security";
import { createVerificationToken } from "@/lib/email-verification";
import { sendWelcomeVerificationEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = await checkLoginRateLimit(`register:${ip}`);
    if (rl && !rl.success) {
      return NextResponse.json(
        { success: false, message: "Too many attempts. Please try again in a few minutes." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const result = registerSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { success: false, message: "Invalid fields", errors: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { email, password, name } = result.data;
    const normalizedEmail = email.toLowerCase();

    const [existingUser, userRole] = await Promise.all([
      prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: { id: true },
      }),
      prisma.role.findUnique({
        where: { name: "user" },
        include: {
          permissions: {
            include: {
              permission: { select: { name: true } },
            },
          },
        },
      }),
    ]);

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Email already registered" },
        { status: 400 }
      );
    }

    if (!userRole) {
      console.error("Default 'user' role not found in the database. Ensure db:seed has run.");
      return NextResponse.json(
        { success: false, message: "System configuration error. Please try again later." },
        { status: 500 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verification = createVerificationToken();
    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        name,
        passwordHash: hashedPassword,
        roleId: userRole.id,
        subscriptionTier: "free",
        isActive: true,
        isVerified: false,
        verificationToken: verification.storedValue,
        onboardingCompleted: false,
        lastLogin: new Date(),
        preferences: {
          create: {
            aiInvolvementLevel: "moderate",
            enableReflectiveResponses: true,
            enablePatternInsights: true,
            enableWritingPrompts: true,
            notificationDailyReminder: true,
            notificationTime: "20:00",
            notificationWeeklyStory: true,
            theme: "light",
            textSize: "medium",
            weeklyStoryDay: "sunday",
            narrativeStylePreference: "third_person",
          },
        },
        subscription: {
          create: {
            subscriptionTier: "free",
            status: "active",
            currency: "USD",
          },
        },
      },
    });

    // Defer audit logging and welcome email so registration redirects immediately.
    after(async () => {
      await Promise.all([
        logAudit({
          userId: user.id,
          action: "register",
          resourceType: "user",
          resourceId: user.id,
          status: "success",
        }),
        sendWelcomeVerificationEmail({
          to: user.email,
          name: user.name,
          token: verification.rawToken,
        }),
      ]);
    });

    // Mint the NextAuth JWT session cookie directly so the client skips a second signIn round-trip.
    let sessionCookie: { name: string; value: string; secure: boolean; maxAge: number } | null = null;
    const authSecret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;
    if (authSecret) {
      try {
        const configuredUrl = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL;
        const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
        const useSecureCookies = configuredUrl
          ? configuredUrl.startsWith("https://")
          : forwardedProto === "https" || req.url.startsWith("https://");
        const cookieName = useSecureCookies
          ? "__Secure-authjs.session-token"
          : "authjs.session-token";
        const maxAge = 30 * 24 * 60 * 60;
        const permissions = userRole.permissions.map((rp) => rp.permission.name);

        const value = await encode({
          secret: authSecret,
          salt: cookieName,
          maxAge,
          token: {
            sub: String(user.id),
            id: String(user.id),
            email: user.email,
            name: user.name,
            role: userRole.name,
            subscriptionTier: user.subscriptionTier,
            permissions,
            isVerified: user.isVerified,
            onboardingCompleted: user.onboardingCompleted,
          },
        });

        sessionCookie = { name: cookieName, value, secure: useSecureCookies, maxAge };
      } catch (encodeError) {
        console.error("Failed to issue session cookie on registration:", encodeError);
      }
    }

    const response = NextResponse.json(
      {
        success: true,
        message: "User registered successfully",
        signedIn: Boolean(sessionCookie),
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
      { status: 201 }
    );

    if (sessionCookie) {
      response.cookies.set(sessionCookie.name, sessionCookie.value, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: sessionCookie.secure,
        maxAge: sessionCookie.maxAge,
      });
    }

    return response;
  } catch (error) {
    console.error("Registration error:", error);
    
    await logAudit({
      action: "register",
      resourceType: "user",
      status: "failed",
      errorMessage: error instanceof Error ? error.message : "Unknown error",
    });

    return NextResponse.json(
      { success: false, message: "An unexpected error occurred during registration" },
      { status: 500 }
    );
  }
}
