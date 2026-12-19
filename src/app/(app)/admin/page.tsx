"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, ChevronRight, History, Shield, Users } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/hooks/use-auth";
import { PERMISSIONS } from "@/config/permissions";
import { Card } from "@/components/ui/card";
import { PageHeader, PageShell, StatTile, StatusBadge } from "@/components/design-system";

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

interface AuditItem {
  id: number;
  action: string;
  resourceType: string | null;
  resourceId: number | null;
  status: string | null;
  createdAt: string;
  user: { id: number; name: string; email: string } | null;
}

export default function AdminOverviewPage() {
  const { hasPermission, isLoading } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentLogs, setRecentLogs] = useState<AuditItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canAccess = hasPermission(PERMISSIONS.ADMIN_ACCESS);

  useEffect(() => {
    if (!canAccess) return;
    let active = true;

    Promise.all([
      fetch("/api/admin/stats").then((r) => r.json()),
      fetch("/api/admin/audit?limit=5").then((r) => r.json()),
    ])
      .then(([statsJson, auditJson]) => {
        if (!active) return;
        if (statsJson?.success) setStats(statsJson.data);
        if (auditJson?.success) setRecentLogs(auditJson.data);
        if (!statsJson?.success && !auditJson?.success) {
          setError("Could not load admin overview right now.");
        }
      })
      .catch(() => {
        if (active) setError("Could not load admin overview right now.");
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });

    return () => {
      active = false;
    };
  }, [canAccess]);

  if (isLoading) return null;

  if (!canAccess) {
    return (
      <PageShell width="workspace">
        <Card className="rounded-2xl border-border p-8 text-center text-sm text-muted-foreground shadow-none">
          Admin access is required to view this console.
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell width="workspace">
      <PageHeader
        title="Admin Console"
        description="Live account health, membership totals, and recent system activity."
        icon={<Shield aria-hidden="true" className="w-5 h-5" />}
      />

      {error && (
        <Card className="rounded-2xl border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive shadow-none">
          {error}
        </Card>
      )}

      {/* People & Membership KPIs */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-0.5">
          People & Membership
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatTile
            label="Total Accounts"
            value={loadingData ? "-" : stats?.totalUsers ?? 0}
            detail={stats ? `${stats.newUsers7d} joined last 7 days` : "Loading"}
          />
          <StatTile
            label="Active (30d)"
            value={loadingData ? "-" : stats?.activeUsers30d ?? 0}
            detail={stats ? `${stats.inactiveUsers} deactivated` : "Loading"}
          />
          <StatTile
            label="Active Subscriptions"
            value={loadingData ? "-" : stats?.activeSubscriptions ?? 0}
            detail={stats ? `${stats.premiumUsers} premium or master` : "Loading"}
            tone="warm"
          />
          <StatTile
            label="Audit Events (24h)"
            value={loadingData ? "-" : stats?.recentAuditCount24h ?? 0}
            detail="Auth, billing, and admin actions"
            tone="default"
          />
        </div>
      </section>

      {/* Writing & Guidance KPIs */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-0.5">
          Writing & Guidance
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatTile
            label="Journal Entries"
            value={loadingData ? "-" : stats?.totalEntries ?? 0}
            detail={stats ? `${stats.entriesThisWeek} written last 7 days` : "Loading"}
          />
          <StatTile
            label="Weekly Stories"
            value={loadingData ? "-" : stats?.totalStories ?? 0}
            tone="default"
          />
          <StatTile
            label="Gentle Reflections"
            value={loadingData ? "-" : stats?.totalReflections ?? 0}
            tone="default"
          />
          <StatTile
            label="Free Tier Accounts"
            value={loadingData ? "-" : stats?.freeUsers ?? 0}
            tone="default"
          />
        </div>
      </section>

      {/* Quick Navigation */}
      <section className="grid sm:grid-cols-3 gap-3">
        <Link href="/admin/users" className="group">
          <Card className="rounded-2xl border-border p-4 flex flex-row items-center justify-between gap-3 hover:border-brand/40 transition-colors shadow-none h-full">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-brand-soft flex items-center justify-center shrink-0">
                <Users aria-hidden="true" className="w-5 h-5 text-brand" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-foreground">Manage Users</h3>
                <p className="text-xs text-muted-foreground truncate">
                  Search, filter, tier, role, status.
                </p>
              </div>
            </div>
            <ChevronRight aria-hidden="true" className="w-4 h-4 text-muted-foreground group-hover:text-brand shrink-0" />
          </Card>
        </Link>

        <Link href="/admin/audit" className="group">
          <Card className="rounded-2xl border-border p-4 flex flex-row items-center justify-between gap-3 hover:border-brand/40 transition-colors shadow-none h-full">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-warm-soft flex items-center justify-center shrink-0">
                <History aria-hidden="true" className="w-5 h-5 text-warm" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-foreground">Audit Activity</h3>
                <p className="text-xs text-muted-foreground truncate">
                  Track sign-ins and admin edits.
                </p>
              </div>
            </div>
            <ChevronRight aria-hidden="true" className="w-4 h-4 text-muted-foreground group-hover:text-brand shrink-0" />
          </Card>
        </Link>

        <Link href="/admin/stats" className="group">
          <Card className="rounded-2xl border-border p-4 flex flex-row items-center justify-between gap-3 hover:border-brand/40 transition-colors shadow-none h-full">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                <BarChart3 aria-hidden="true" className="w-5 h-5 text-brand" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-foreground">System Totals</h3>
                <p className="text-xs text-muted-foreground truncate">
                  Full breakdown of platform counts.
                </p>
              </div>
            </div>
            <ChevronRight aria-hidden="true" className="w-4 h-4 text-muted-foreground group-hover:text-brand shrink-0" />
          </Card>
        </Link>
      </section>

      {/* Recent Audit Activity Preview */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Recent Activity
          </h2>
          <Link
            href="/admin/audit"
            className="text-xs font-medium text-brand hover:underline underline-offset-4"
          >
            View all
          </Link>
        </div>
        <Card className="rounded-2xl border-border divide-y divide-border/70 overflow-hidden shadow-none">
          {loadingData ? (
            <div className="p-6 text-center text-xs text-muted-foreground">
              Loading recent events...
            </div>
          ) : recentLogs.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted-foreground">
              No audit events recorded yet.
            </div>
          ) : (
            recentLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-foreground">
                      {log.action.replace(/_/g, " ")}
                    </span>
                    <StatusBadge
                      tone={log.status === "failure" ? "danger" : "success"}
                    >
                      {log.status || "recorded"}
                    </StatusBadge>
                  </div>
                  <span className="text-[11px] text-muted-foreground truncate">
                    {log.user ? `${log.user.name} (${log.user.email})` : "System"}
                    {log.resourceType ? ` on ${log.resourceType}` : ""}
                    {log.resourceId ? ` #${log.resourceId}` : ""}
                  </span>
                </div>
                <span className="text-[11px] text-muted-foreground shrink-0">
                  {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                </span>
              </div>
            ))
          )}
        </Card>
      </section>
    </PageShell>
  );
}
