"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { PERMISSIONS } from "@/config/permissions";
import { Card } from "@/components/ui/card";

interface AdminStats {
  totalUsers: number;
  activeUsers30d: number;
  freeUsers: number;
  premiumUsers: number;
  totalEntries: number;
  entriesThisWeek: number;
  totalStories: number;
  totalReflections: number;
}

export default function AdminStatsPage() {
  const { hasPermission } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasPermission(PERMISSIONS.ADMIN_ACCESS)) return;
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setStats(json.data);
      })
      .finally(() => setLoading(false));
  }, [hasPermission]);

  if (!hasPermission(PERMISSIONS.ADMIN_ACCESS)) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Admin access required.</div>;
  }

  return (
    <div className="flex flex-col gap-5 p-5 sm:p-6 md:p-8 lg:p-10 pb-24 max-w-5xl w-full mx-auto">
      <div className="flex items-center gap-3">
        <Link
          href="/admin"
          aria-label="Back to admin"
          className="min-h-11 min-w-11 flex items-center justify-center -ml-2 rounded-full hover:bg-muted text-muted-foreground"
        >
          <ArrowLeft aria-hidden="true" className="w-4 h-4" />
        </Link>
        <h2 className="text-xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
          System Stats
        </h2>
      </div>

      {loading || !stats ? (
        <div className="py-10 flex justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {[
            ["Total Users", stats.totalUsers],
            ["Active (30d)", stats.activeUsers30d],
            ["Free Tier", stats.freeUsers],
            ["Premium / Master", stats.premiumUsers],
            ["Total Entries", stats.totalEntries],
            ["Entries (7d)", stats.entriesThisWeek],
            ["Weekly Stories", stats.totalStories],
            ["AI Reflections", stats.totalReflections],
          ].map(([label, val]) => (
            <Card key={String(label)} className="rounded-2xl border-border p-4 flex flex-col gap-0.5">
              <span className="text-2xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
                {val}
              </span>
              <span className="text-[11px] text-muted-foreground">{label}</span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
