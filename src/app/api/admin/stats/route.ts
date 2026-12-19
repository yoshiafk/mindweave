import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/config/permissions";

export async function GET() {
  const authResult = await requireAuth([PERMISSIONS.ADMIN_ACCESS], { fresh: true });
  if ("error" in authResult) return authResult.error;

  try {
    const now = new Date();
    const oneDayAgo = new Date(now);
    oneDayAgo.setUTCDate(oneDayAgo.getUTCDate() - 1);
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 7);
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 30);

    const [
      totalUsers,
      activeUsers30d,
      newUsers7d,
      inactiveUsers,
      freeUsers,
      premiumUsers,
      activeSubscriptions,
      totalEntries,
      entriesThisWeek,
      totalStories,
      totalReflections,
      recentAuditCount24h,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { lastLogin: { gte: thirtyDaysAgo } } }),
      prisma.user.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      prisma.user.count({ where: { isActive: false } }),
      prisma.user.count({ where: { subscriptionTier: "free" } }),
      prisma.user.count({ where: { subscriptionTier: { in: ["premium", "master"] } } }),
      prisma.subscription.count({ where: { status: "active" } }),
      prisma.journalEntry.count(),
      prisma.journalEntry.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      prisma.weeklyStory.count(),
      prisma.aiReflection.count(),
      prisma.auditLog.count({ where: { createdAt: { gte: oneDayAgo } } }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        totalUsers,
        activeUsers30d,
        newUsers7d,
        inactiveUsers,
        freeUsers,
        premiumUsers,
        activeSubscriptions,
        totalEntries,
        entriesThisWeek,
        totalStories,
        totalReflections,
        recentAuditCount24h,
      },
    });
  } catch (error) {
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json({ success: false, message: "Failed to load admin stats" }, { status: 500 });
  }
}
