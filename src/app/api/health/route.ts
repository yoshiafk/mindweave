import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const health = {
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: "unknown",
    version: process.env.npm_package_version || "0.1.0",
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
    health.database = "connected";
    return NextResponse.json(health);
  } catch {
    health.status = "degraded";
    health.database = "disconnected";
    return NextResponse.json(health, { status: 503 });
  }
}
