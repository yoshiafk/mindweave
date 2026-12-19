"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, MailCheck, Search } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { PERMISSIONS } from "@/config/permissions";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageHeader, PageShell, StatusBadge } from "@/components/design-system";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { cn } from "@/lib/utils";

interface AdminUser {
  id: number;
  email: string;
  name: string;
  subscriptionTier: "free" | "premium" | "master" | string;
  isActive: boolean;
  isVerified: boolean;
  lastLogin: string | null;
  createdAt: string;
  role: { name: "user" | "premium_user" | "master" | string };
  _count: { entries: number; stories: number };
}

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const TIER_FILTERS = ["all", "free", "premium", "master"] as const;
const STATUS_FILTERS = ["all", "true", "false"] as const;
const VERIFIED_FILTERS = ["all", "true", "false"] as const;

export default function AdminUsersPage() {
  const { user: currentUser, hasPermission } = useAuth();
  const currentAdminId = currentUser?.id ? parseInt(currentUser.id, 10) : null;
  const canAccess = hasPermission(PERMISSIONS.ADMIN_ACCESS);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 1,
  });
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<(typeof TIER_FILTERS)[number]>("all");
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>("all");
  const [verifiedFilter, setVerifiedFilter] = useState<(typeof VERIFIED_FILTERS)[number]>("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    if (!canAccess) return;
    let active = true;
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "20");
    if (appliedQuery.trim()) params.set("q", appliedQuery.trim());
    if (tierFilter !== "all") params.set("tier", tierFilter);
    if (statusFilter !== "all") params.set("active", statusFilter);
    if (verifiedFilter !== "all") params.set("verified", verifiedFilter);

    fetch(`/api/admin/users?${params.toString()}`)
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (ok && json.success) {
          setUsers(json.data);
          if (json.meta) setMeta(json.meta);
        } else {
          toast.error(json?.message || "Failed to load users.");
        }
      })
      .catch(() => {
        if (active) toast.error("Failed to load users.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [canAccess, page, appliedQuery, tierFilter, statusFilter, verifiedFilter]);

  const updateUser = async (
    targetId: number,
    patch: { subscriptionTier?: string; roleName?: string; isActive?: boolean; isVerified?: boolean },
    successMessage: string
  ) => {
    setUpdatingId(targetId);
    try {
      const res = await fetch(`/api/admin/users/${targetId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Update failed.");
      setUsers((prev) =>
        prev.map((row) =>
          row.id === targetId ? { ...row, ...json.data } : row
        )
      );
      toast.success(successMessage);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update user.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (!canAccess) {
    return (
      <AdminAccessDenied message="Admin access is required to manage users." />
    );
  }

  return (
    <PageShell width="workspace">
      <PageHeader
        title="Users"
        description={`${meta.total} total account${meta.total === 1 ? "" : "s"} matching the current filters.`}
        backHref="/admin"
        backLabel="Back to Admin Console"
      />

      {/* Search + Filters */}
      <Card className="rounded-2xl border-border p-4 flex flex-col gap-3 shadow-none">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setAppliedQuery(query);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search aria-hidden="true" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or email..."
              aria-label="Search users"
              className="pl-9 text-base md:text-sm h-10 rounded-xl"
            />
          </div>
          <Button type="submit" variant="outline" className="h-10 rounded-xl px-4 text-xs">
            Search
          </Button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by tier">
            {TIER_FILTERS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTierFilter(t);
                  setPage(1);
                }}
                aria-pressed={tierFilter === t}
                className={cn(
                  "min-h-8 px-3 rounded-lg text-xs font-medium border transition-colors capitalize",
                  tierFilter === t
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:bg-muted hover:text-foreground"
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by status">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setStatusFilter(s);
                  setPage(1);
                }}
                aria-pressed={statusFilter === s}
                className={cn(
                  "min-h-8 px-3 rounded-lg text-xs font-medium border transition-colors",
                  statusFilter === s
                    ? "bg-brand-soft text-brand border-brand-border"
                    : "bg-card text-muted-foreground border-border hover:bg-muted hover:text-foreground"
                )}
              >
                {s === "all" ? "All status" : s === "true" ? "Active" : "Inactive"}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by email verification">
            {VERIFIED_FILTERS.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  setVerifiedFilter(v);
                  setPage(1);
                }}
                aria-pressed={verifiedFilter === v}
                className={cn(
                  "min-h-8 px-3 rounded-lg text-xs font-medium border transition-colors",
                  verifiedFilter === v
                    ? "bg-brand-soft text-brand border-brand-border"
                    : "bg-card text-muted-foreground border-border hover:bg-muted hover:text-foreground"
                )}
              >
                {v === "all" ? "All emails" : v === "true" ? "Verified" : "Unverified"}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading users...</span>
        </div>
      ) : users.length === 0 ? (
        <Card className="rounded-2xl border-border p-8 text-center text-sm text-muted-foreground shadow-none">
          No users match these filters. Try clearing your search or switching tier filters.
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {users.map((u) => {
            const isSelf = currentAdminId === u.id;
            const isBusy = updatingId === u.id;
            return (
              <Card
                key={u.id}
                className="rounded-2xl border-border p-4 flex flex-col gap-3 shadow-none"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-foreground truncate">{u.name}</p>
                      {isSelf && <StatusBadge tone="brand">You</StatusBadge>}
                      <StatusBadge tone={u.isActive ? "success" : "danger"}>
                        {u.isActive ? "Active" : "Inactive"}
                      </StatusBadge>
                      <StatusBadge tone={u.isVerified ? "brand" : "warm"}>
                        {u.isVerified ? "Email verified" : "Unverified"}
                      </StatusBadge>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                  </div>
                  <div className="text-[11px] text-muted-foreground text-right">
                    <p>
                      {u._count.entries} entries, {u._count.stories} stories
                    </p>
                    <p>
                      {u.lastLogin
                        ? `Last seen ${formatDistanceToNow(new Date(u.lastLogin), { addSuffix: true })}`
                        : "Never signed in"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/70">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Tier</span>
                      <select
                        value={u.subscriptionTier}
                        disabled={isBusy}
                        onChange={(e) =>
                          updateUser(
                            u.id,
                            { subscriptionTier: e.target.value },
                            `Updated tier for ${u.name} to ${e.target.value}.`
                          )
                        }
                        className="h-9 rounded-lg border border-border bg-card px-2.5 text-base md:text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
                      >
                        <option value="free">Free</option>
                        <option value="premium">Premium</option>
                        <option value="master">Master</option>
                      </select>
                    </label>

                    <label className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Role</span>
                      <select
                        value={u.role.name}
                        disabled={isBusy || isSelf}
                        onChange={(e) =>
                          updateUser(
                            u.id,
                            { roleName: e.target.value },
                            `Updated role for ${u.name} to ${e.target.value}.`
                          )
                        }
                        className="h-9 rounded-lg border border-border bg-card px-2.5 text-base md:text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
                      >
                        <option value="user">user</option>
                        <option value="premium_user">premium_user</option>
                        <option value="master">master</option>
                      </select>
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant={u.isVerified ? "outline" : "default"}
                      disabled={isBusy}
                      onClick={() =>
                        updateUser(
                          u.id,
                          { isVerified: !u.isVerified },
                          `${u.name}'s email is now marked ${!u.isVerified ? "verified" : "unverified"}.`
                        )
                      }
                      className={cn(
                        "h-9 rounded-lg px-3 text-xs gap-1.5",
                        !u.isVerified && "bg-primary hover:bg-brand-hover text-primary-foreground"
                      )}
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : !u.isVerified ? (
                        <>
                          <MailCheck aria-hidden="true" className="w-3.5 h-3.5" />
                          Verify Email
                        </>
                      ) : (
                        "Mark Unverified"
                      )}
                    </Button>

                    <Button
                      size="sm"
                      variant={u.isActive ? "outline" : "default"}
                      disabled={isBusy || isSelf}
                      onClick={() =>
                        updateUser(
                          u.id,
                          { isActive: !u.isActive },
                          `${u.name} is now ${!u.isActive ? "active" : "inactive"}.`
                        )
                      }
                      className="h-9 rounded-lg px-3 text-xs"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : u.isActive ? (
                        "Deactivate"
                      ) : (
                        "Reactivate"
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination */}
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
