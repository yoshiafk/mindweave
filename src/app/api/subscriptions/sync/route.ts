import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-helpers";
import { applyPolarSubscription, normalizePolarSubscription } from "@/lib/billing";
import { getPolar, isPolarConfigured } from "@/lib/polar";

/**
 * Pulls the caller's subscription straight from Polar and applies it locally.
 * Used on return from checkout so access never depends on webhook timing.
 */
export async function POST() {
  const authResult = await requireAuth(undefined, { fresh: true });
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  if (!isPolarConfigured()) {
    return NextResponse.json(
      { success: false, message: "Billing is temporarily unavailable." },
      { status: 503 }
    );
  }

  try {
    const polar = getPolar();
    const page = await polar.subscriptions.list({
      externalCustomerId: String(userId),
      active: true,
      limit: 5,
    });

    let applied = false;
    for await (const response of page) {
      for (const sub of response.result.items) {
        const owner = await applyPolarSubscription(normalizePolarSubscription(sub), {
          userIdHint: userId,
        });
        if (owner === userId) applied = true;
      }
      break;
    }

    return NextResponse.json({ success: true, data: { applied } });
  } catch (error) {
    console.error("POST /api/subscriptions/sync error:", error);
    return NextResponse.json(
      { success: false, message: "Could not confirm your membership yet." },
      { status: 500 }
    );
  }
}
