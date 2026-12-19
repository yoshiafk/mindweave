"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { PERMISSIONS } from "@/config/permissions";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, PageShell, StatusBadge } from "@/components/design-system";

interface AuditLogEntry {
  id: number;
  action: string;
  resourceType: string | null;
  resourceId: number | null;
  ipAddress: string | null;
  status: string | null;
  errorMessage: string | null;
  createdAt: string;
  user: { id: number; name: string; email: string } | null;
}

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function AdminAuditPage() {
  const { hasPermission } = useAuth();
  const canAccess = hasPermission(PERMISSIONS.ADMIN_ACCESS);

  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [actions, setActions] = useState<string[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 1,
  });
  const [actionFilter, setActionFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "success" | "failure">("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!canAccess) return;
    let active = true;
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "20");
    if (actionFilter) params.set("action", actionFilter);
    if (statusFilter) params.set("status", statusFilter);

    fetch(`/api/admin/audit?${params.toString()}`)
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (ok && json.success) {
          setLogs(json.data);
          if (Array.isArray(json.actions)) setActions(json.actions);
          if (json.meta) setMeta(json.meta);
        } else {
          toast.error(json?.message || "Failed to load audit logs.");
        }
      })
      .catch(() => {
        if (active) toast.error("Failed to load audit logs.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [canAccess, page, actionFilter, statusFilter]);

  if (!canAccess) {
    return (
      <PageShell width="workspace">
        <Card className="rounded-2xl border-border p-8 text-center text-sm text-muted-foreground shadow-none">
          Admin access is required to view audit logs.
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell width="workspace">
      <PageHeader
        title="Audit Activity"
        description={`${meta.total} recorded event${meta.total === 1 ? "" : "s"} across sign-ins, billing, and admin updates.`}
        backHref="/admin"
        backLabel="Back to Admin Console"
      />

      <Card className="rounded-2xl border-border p-4 flex flex-wrap items-center gap-3 shadow-none">
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Action</span>
          <select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-border bg-card px-2.5 text-base md:text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <option value="">All actions</option>
            {actions.map((act) => (
              <option key={act} value={act}>
                {act}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Status</span>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "" | "success" | "failure");
              setPage(1);
            }}
            className="h-9 rounded-lg border border-border bg-card px-2.5 text-base md:text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <option value="">All statuses</option>
            <option value="success">Success</option>
            <option value="failure">Failure</option>
          </select>
        </label>
      </Card>

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading audit logs...</span>
        </div>
      ) : logs.length === 0 ? (
        <Card className="rounded-2xl border-border p-8 text-center text-sm text-muted-foreground shadow-none">
          No audit events match the selected filters.
        </Card>
      ) : (
        <Card className="rounded-2xl border-border divide-y divide-border/70 overflow-hidden shadow-none">
          {logs.map((log) => (
            <div key={log.id} className="p-4 flex flex-col gap-1.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-foreground">
                    {log.action.replace(/_/g, " ")}
                  </span>
                  <StatusBadge
                    tone={log.status === "failure" ? "danger" : log.status === "success" ? "success" : "neutral"}
                  >
                    {log.status || "recorded"}
                  </StatusBadge>
                  {log.resourceType && (
                    <StatusBadge tone="neutral">
                      {log.resourceType}
                      {log.resourceId ? ` #${log.resourceId}` : ""}
                    </StatusBadge>
                  )}
                </div>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  {format(new Date(log.createdAt), "MMM d, yyyy HH:mm")}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                <span>
                  Actor: {log.user ? `${log.user.name} (${log.user.email})` : "System"}
                </span>
                {log.ipAddress && <span>IP: {log.ipAddress}</span>}
              </div>

              {log.errorMessage && (
                <p className="text-[11px] text-destructive bg-destructive/10 rounded-lg px-2.5 py-1.5 mt-0.5">
                  {log.errorMessage}
                </p>
              )}
            </div>
          ))}
        </Card>
      )}

      {meta.totalPages > 1 && (
        <div className="flex items-center justify-between pt-1">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="h-9 rounded-xl gap-1 text-xs"
          >
            <ChevronLeft aria-hidden="true" className="w-3.5 h-3.5" />
            Previous
          </Button>
          <span className="text-xs text-muted-foreground tabular-nums">
            Page {meta.page} of {meta.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= meta.totalPages || loading}
            onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            className="h-9 rounded-xl gap-1 text-xs"
          >
            Next
            <ChevronRight aria-hidden="true" className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}
    </PageShell>
  );
}
