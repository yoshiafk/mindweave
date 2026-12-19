"use client";

import React from "react";
import Link from "next/link";
import { BarChart3, Shield, Users } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { PERMISSIONS } from "@/config/permissions";
import { Card } from "@/components/ui/card";

export default function AdminOverviewPage() {
  const { hasPermission, isLoading } = useAuth();

  if (isLoading) return null;

  if (!hasPermission(PERMISSIONS.ADMIN_ACCESS)) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        Admin access required.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 p-5 sm:p-6 md:p-8 lg:p-10 pb-24 max-w-5xl w-full mx-auto">
      <div className="flex items-center gap-2">
        <Shield className="w-5 h-5 text-[#4A5B7C] dark:text-[#8FA1C4]" />
        <h2 className="text-2xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
          Admin Console
        </h2>
      </div>

      <Link href="/admin/users">
        <Card className="rounded-2xl border-border p-5 flex flex-row items-center gap-4 hover:border-[#4A5B7C]/40 transition-colors">
          <div className="w-10 h-10 rounded-full bg-[#4A5B7C]/10 flex items-center justify-center">
            <Users className="w-5 h-5 text-[#4A5B7C] dark:text-[#8FA1C4]" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Manage Users</h3>
            <p className="text-xs text-muted-foreground">Search users, tiers, and active status.</p>
          </div>
        </Card>
      </Link>

      <Link href="/admin/stats">
        <Card className="rounded-2xl border-border p-5 flex flex-row items-center gap-4 hover:border-[#4A5B7C]/40 transition-colors">
          <div className="w-10 h-10 rounded-full bg-[#B8A9C9]/25 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-[#4A5B7C] dark:text-[#8FA1C4]" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">System Statistics</h3>
            <p className="text-xs text-muted-foreground">Users, entries, stories, and reflections.</p>
          </div>
        </Card>
      </Link>
    </div>
  );
}
