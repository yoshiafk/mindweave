"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { PERMISSIONS } from "@/config/permissions";
import { Card } from "@/components/ui/card";
import { PageHeader, PageShell, StatTile } from "@/components/design-system";

interface AdminStats {
  totalUsers: number;
  activeUsers30d: number;
  newUsers7d: number;
  inactiveUsers: number;
  freeUsers: number;
  premiumUsers: number;
  activeSubscriptions: number;
  totalEntries: number;
  entriesThisWeek: number;
  totalStories: number;
  totalReflections: number;
  recentAuditCount24h: number;
}

export default function AdminStatsPage() {
  const { hasPermission } = useAuth();
  const canAccess = hasPermission(PERMISSIONS.ADMIN_ACCESS);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!canAccess) return;
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setStats(json.data);
      })
      .finally(() => setLoading(false));
  }, [canAccess]);

  if (!canAccess) {
    return (
      <PageShell width="workspace">
        <Card className="rounded-2xl border-border p-8 text-center text-sm text-muted-foreground shadow-none">
          Admin access is required to view system totals.
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell width="workspace">
      <PageHeader
        title="System Totals"
        description="Snapshot of live accounts, subscriptions, writing volume, and recent audit activity."
        backHref="/admin"
        backLabel="Back to Admin Console"
      />

      {loading || !stats ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading system totals...</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          <StatTile label="Total Users" value={stats.totalUsers} />
          <StatTile label="Active (30d)" value={stats.activeUsers30d} />
          <StatTile label="New Users (7d)" value={stats.newUsers7d} tone="warm" />
          <StatTile label="Inactive Accounts" value={stats.inactiveUsers} tone="default" />
          <StatTile label="Free Tier" value={stats.freeUsers} tone="default" />
          <StatTile label="Premium / Master" value={stats.premiumUsers} tone="warm" />
          <StatTile label="Active Subscriptions" value={stats.activeSubscriptions} tone="warm" />
          <StatTile label="Total Entries" value={stats.totalEntries} />
          <StatTile label="Entries (7d)" value={stats.entriesThisWeek} />
          <StatTile label="Weekly Stories" value={stats.totalStories} tone="default" />
          <StatTile label="Gentle Reflections" value={stats.totalReflections} tone="default" />
          <StatTile label="Audit Events (24h)" value={stats.recentAuditCount24h} tone="default" />
        </div>
      )}
    </PageShell>
  );
}
