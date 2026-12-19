"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { PERMISSIONS } from "@/config/permissions";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AdminUser {
  id: number;
  email: string;
  name: string;
  subscriptionTier: string;
  isActive: boolean;
  role: { name: string };
  _count: { entries: number; stories: number };
}

export default function AdminUsersPage() {
  const { hasPermission } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async (search = "") => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users?q=${encodeURIComponent(search)}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setUsers(json.data);
      }
    } catch {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasPermission(PERMISSIONS.ADMIN_ACCESS)) return;
    let active = true;
    fetch("/api/admin/users")
      .then((res) => res.json())
      .then((json) => {
        if (active && json?.success) {
          setUsers(json.data);
        }
      })
      .catch(() => {
        if (active) toast.error("Failed to load users");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hasPermission]);

  const toggleActive = async (u: AdminUser) => {
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !u.isActive }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Update failed");
      setUsers((prev) =>
        prev.map((row) => (row.id === u.id ? { ...row, isActive: !u.isActive } : row))
      );
      toast.success(`User ${!u.isActive ? "activated" : "deactivated"}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update user");
    }
  };

  if (!hasPermission(PERMISSIONS.ADMIN_ACCESS)) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Admin access required.</div>;
  }

  return (
    <div className="flex flex-col gap-4 p-5 sm:p-6 md:p-8 lg:p-10 pb-24 max-w-5xl w-full mx-auto">
      <div className="flex items-center gap-3">
        <Link
          href="/admin"
          aria-label="Back to admin"
          className="min-h-11 min-w-11 flex items-center justify-center -ml-2 rounded-full hover:bg-muted text-muted-foreground"
        >
          <ArrowLeft aria-hidden="true" className="w-4 h-4" />
        </Link>
        <h2 className="text-xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
          Users
        </h2>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadUsers(query);
        }}
        className="flex gap-2"
      >
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or email..."
            className="pl-8 text-base md:text-xs h-9"
          />
        </div>
        <Button type="submit" size="sm" variant="outline" className="h-9 text-xs">
          Search
        </Button>
      </form>

      {loading ? (
        <div className="py-10 flex justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {users.map((u) => (
            <Card key={u.id} className="rounded-2xl border-border p-4 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{u.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                </div>
                <Badge variant={u.subscriptionTier === "free" ? "secondary" : "default"} className="text-[10px] capitalize shrink-0">
                  {u.subscriptionTier}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1 border-t border-border/50">
                <span>
                  {u._count.entries} entries • {u._count.stories} stories
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => toggleActive(u)}
                  className="h-7 text-[11px] px-2"
                >
                  {u.isActive ? "Active" : "Inactive"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
