import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth-helpers";
import { getPolar, isPolarConfigured, PLANS } from "@/lib/polar";

const checkoutSchema = z.object({
  billingCycle: z.enum(["monthly", "annual"]).default("annual"),
});

export async function POST(req: Request) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const { user } = authResult;

  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid billing cycle" },
        { status: 400 }
      );
    }

    if (!isPolarConfigured()) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Polar billing is not configured yet. Add POLAR_ACCESS_TOKEN and product IDs to enable checkout.",
        },
        { status: 503 }
      );
    }

    const plan = PLANS[parsed.data.billingCycle];
    if (!plan.productId) {
      return NextResponse.json(
        {
          success: false,
          message: `Polar product ID for ${parsed.data.billingCycle} plan is not configured.`,
        },
        { status: 503 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const polar = getPolar();

    const checkout = await polar.checkouts.create({
      products: [plan.productId],
      externalCustomerId: user.id,
      customerEmail: user.email || undefined,
      successUrl: `${appUrl}/settings/subscription?success=true&checkout_id={CHECKOUT_ID}`,
      returnUrl: `${appUrl}/settings/subscription`,
      metadata: { userId: user.id, billingCycle: parsed.data.billingCycle },
    });

    return NextResponse.json({
      success: true,
      data: { url: checkout.url, sessionId: checkout.id },
    });
  } catch (error) {
    console.error("POST /api/subscriptions/checkout error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to start checkout session" },
      { status: 500 }
    );
  }
}
