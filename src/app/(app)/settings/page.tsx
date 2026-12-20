"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  CreditCard,
  Download,
  HeartHandshake,
  LogOut,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { usePreferences, useUpdatePreferences } from "@/hooks/use-preferences";
import { AiSettings } from "@/components/settings/ai-settings";
import { NotificationSettings } from "@/components/settings/notification-settings";
import { AppearanceSettings } from "@/components/settings/appearance-settings";
import { PrivacyLockSettings } from "@/components/settings/privacy-lock-settings";
import { ExportDialog } from "@/components/settings/export-dialog";
import {
  clearPinUnlockSession,
  usePrivacyLock,
} from "@/components/layout/privacy-lock-provider";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { CardListSkeleton } from "@/components/shared/loading-skeleton";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/config/permissions";

export default function SettingsPage() {
  const router = useRouter();
  const { user, hasPermission, signOut } = useAuth();
  const { data: preferences, isLoading } = usePreferences();
  const updatePrefs = useUpdatePreferences();
  const { openCalmReset } = usePrivacyLock();

  const [exportOpen, setExportOpen] = useState(false);
  const [deleteDataOpen, setDeleteDataOpen] = useState(false);
  const [deletingData, setDeletingData] = useState(false);

  const isAdmin = hasPermission(PERMISSIONS.ADMIN_ACCESS);

  const handleDeleteAllData = async () => {
    setDeletingData(true);
    try {
      const res = await fetch("/api/users/me/data", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "DELETE MY DATA" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not clear your entries");
      toast.success("All journal entries have been cleared.");
      setDeleteDataOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not clear your entries.");
    } finally {
      setDeletingData(false);
    }
  };

  const handleSignOut = async () => {
    clearPinUnlockSession();
    await signOut({ redirect: false });
    router.push("/login");
  };

  if (isLoading || !preferences) {
    return (
      <div className="p-5 sm:p-6 md:p-8 lg:p-10 max-w-3xl w-full mx-auto">
        <CardListSkeleton count={3} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-5 sm:p-6 md:p-8 lg:p-10 pb-24 max-w-3xl w-full mx-auto">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold font-serif text-brand">
          Settings
        </h2>
        <p className="text-xs text-muted-foreground">
          Shape MindWeave to feel calm and right for you.
        </p>
      </div>

      {/* YOUR JOURNAL & PRIVACY */}
      <section className="flex flex-col gap-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-1">
          Your Journal & Privacy
        </h3>
        <Card className="rounded-2xl border-border overflow-hidden divide-y divide-border/60">
          <PrivacyLockSettings
            preferences={preferences}
            onUpdate={(patch) => updatePrefs.mutate(patch)}
          />
          <button
            type="button"
            onClick={() => openCalmReset("plan")}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-muted/40 transition-colors"
          >
            <span className="flex items-center gap-3 text-sm">
              <HeartHandshake aria-hidden="true" className="w-4 h-4 text-brand" />
              {preferences.preferredLanguage === "id"
                ? "Tenangkan Diri & Rencana Aman"
                : "Calm Reset & Safety Plan"}
            </span>
            <ChevronRight aria-hidden="true" className="w-4 h-4 text-muted-foreground" />
          </button>
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-muted/40 transition-colors"
          >
            <span className="flex items-center gap-3 text-sm">
              <Download aria-hidden="true" className="w-4 h-4 text-brand" />
              Download Your Journal
            </span>
            <ChevronRight aria-hidden="true" className="w-4 h-4 text-muted-foreground" />
          </button>
        </Card>
      </section>

      {/* GUIDED REFLECTION */}
      <section className="flex flex-col gap-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-1">
          Guided Reflection
        </h3>
        <AiSettings preferences={preferences} onUpdate={(patch) => updatePrefs.mutate(patch)} />
      </section>

      {/* NOTIFICATIONS */}
      <section className="flex flex-col gap-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-1">
          Notifications
        </h3>
        <NotificationSettings
          preferences={preferences}
          onUpdate={(patch) => updatePrefs.mutate(patch)}
        />
      </section>

      {/* APPEARANCE */}
      <section className="flex flex-col gap-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-1">
          Appearance
        </h3>
        <AppearanceSettings
          preferences={preferences}
          onUpdate={(patch) => updatePrefs.mutate(patch)}
        />
      </section>

      {/* ACCOUNT */}
      <section className="flex flex-col gap-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-1">
          Account
        </h3>
        <Card className="rounded-2xl border-border overflow-hidden divide-y divide-border/60">
          <Link
            href="/settings/account"
            className="flex items-center justify-between px-4 py-3.5 hover:bg-muted/40 transition-colors"
          >
            <span className="flex items-center gap-3 text-sm">
              <User className="w-4 h-4 text-brand" />
              Profile & Security
            </span>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </Link>

          <Link
            href="/settings/subscription"
            className="flex items-center justify-between px-4 py-3.5 hover:bg-muted/40 transition-colors"
          >
            <span className="flex items-center gap-3 text-sm">
              <CreditCard className="w-4 h-4 text-brand" />
              Membership
            </span>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground capitalize">
              {user?.subscriptionTier || "free"}
              <ChevronRight className="w-4 h-4" />
            </span>
          </Link>

          {isAdmin && (
            <Link
              href="/admin"
              className="flex items-center justify-between px-4 py-3.5 hover:bg-muted/40 transition-colors"
            >
              <span className="flex items-center gap-3 text-sm">
                <Shield className="w-4 h-4 text-brand" />
                Admin Dashboard
              </span>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </Link>
          )}
        </Card>
      </section>

      <div className="flex flex-col gap-2 pt-2">
        <Button
          variant="outline"
          onClick={handleSignOut}
          className="w-full rounded-xl h-10 text-xs gap-2"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </Button>

        <Button
          variant="ghost"
          onClick={() => setDeleteDataOpen(true)}
          className="w-full rounded-xl h-10 text-xs text-destructive hover:text-destructive hover:bg-destructive/10 gap-2"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear All Journal Entries
        </Button>
      </div>

      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} />
      <ConfirmDeleteDialog
        open={deleteDataOpen}
        onOpenChange={setDeleteDataOpen}
        title="Clear all journal entries?"
        description="This permanently removes all your entries, weekly stories, reflections, patterns, and milestones. Your account and preferences stay intact."
        confirmLabel="Clear All Entries"
        confirmationText="DELETE MY DATA"
        onConfirm={handleDeleteAllData}
        isLoading={deletingData}
      />
    </div>
  );
}
