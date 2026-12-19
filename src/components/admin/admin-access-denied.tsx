"use client";

import React from "react";
import { signOut } from "next-auth/react";
import { LogOut, Shield } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/design-system";

interface AdminAccessDeniedProps {
  message?: string;
}

export function AdminAccessDenied({
  message = "Admin access is required to view this console.",
}: AdminAccessDeniedProps) {
  return (
    <PageShell width="workspace">
      <Card className="rounded-2xl border-border p-8 flex flex-col items-center gap-4 text-center max-w-md mx-auto shadow-none">
        <div className="w-11 h-11 rounded-xl bg-brand-soft flex items-center justify-center">
          <Shield aria-hidden="true" className="w-5 h-5 text-brand" />
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-bold font-serif text-brand">Admin Only</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">{message}</p>
        </div>
        <Button
          onClick={() => signOut({ callbackUrl: "/login?callbackUrl=/admin" })}
          className="rounded-xl bg-primary hover:bg-brand-hover text-primary-foreground h-10 px-5 text-xs gap-2"
        >
          <LogOut aria-hidden="true" className="w-3.5 h-3.5" />
          Sign out &amp; switch account
        </Button>
      </Card>
    </PageShell>
  );
}
