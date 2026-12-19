"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";

interface UserProfile {
  id: number;
  email: string;
  name: string;
  subscriptionTier: string;
  createdAt: string;
  lastLogin: string | null;
}

export function AccountSettings() {
  const router = useRouter();
  const { signOut } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [savingName, setSavingName] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch("/api/users/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.user) {
          setProfile(data.user);
          setName(data.user.name);
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingName(true);
    try {
      const res = await fetch("/api/users/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update name");
      setProfile((prev) => (prev ? { ...prev, name } : prev));
      toast.success("Name updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update name");
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      const res = await fetch("/api/users/me/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update password");
      setCurrentPassword("");
      setNewPassword("");
      toast.success("Password updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update password");
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const res = await fetch("/api/users/me", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "DELETE ACCOUNT" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete account");
      toast.success("Your account has been deleted.");
      await signOut({ redirect: false });
      router.push("/");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete account");
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Card className="rounded-2xl border-border p-4">
        <form onSubmit={handleSaveName} className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold">Your Profile</h3>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="account-email" className="text-xs text-muted-foreground">Email</Label>
            <Input id="account-email" value={profile?.email || ""} disabled className="text-base md:text-sm opacity-70" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="account-name" className="text-xs text-muted-foreground">Display Name</Label>
            <Input
              id="account-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              minLength={2}
              required
              className="text-base md:text-sm"
            />
          </div>
          {profile && (
            <div className="text-[11px] text-muted-foreground flex flex-col gap-0.5 pt-1">
              <span>Joined: {format(new Date(profile.createdAt), "MMMM d, yyyy")}</span>
              {profile.lastLogin && (
                <span>Last visited: {format(new Date(profile.lastLogin), "MMM d, yyyy 'at' h:mm a")}</span>
              )}
            </div>
          )}
          <Button
            type="submit"
            disabled={savingName}
            className="w-full rounded-xl bg-primary hover:bg-brand-hover text-primary-foreground h-10 text-xs mt-1 gap-1.5"
          >
            {savingName && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save Profile
          </Button>
        </form>
      </Card>

      <Card className="rounded-2xl border-border p-4">
        <form onSubmit={handleChangePassword} className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold">Change Password</h3>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="current-password" className="text-xs text-muted-foreground">Current Password</Label>
            <Input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-password" className="text-xs text-muted-foreground">New Password</Label>
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <span className="text-[10px] text-muted-foreground">
              8+ chars with upper, lower, number & special character.
            </span>
          </div>
          <Button
            type="submit"
            disabled={savingPassword}
            variant="outline"
            className="w-full rounded-xl h-10 text-xs mt-1 gap-1.5"
          >
            {savingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Update Password
          </Button>
        </form>
      </Card>

      <Card className="rounded-2xl border-destructive/30 p-4 flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-destructive">Close Account</h3>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Permanently close your account and remove every entry, story, and reflection.
        </p>
        <Button
          variant="outline"
          onClick={() => setDeleteOpen(true)}
          className="w-full rounded-xl border-destructive/40 text-destructive hover:bg-destructive/10 h-10 text-xs gap-1.5 mt-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete Account
        </Button>
      </Card>

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete your account?"
        description="This permanently closes your MindWeave account and removes every entry, story, and reflection. This cannot be undone."
        confirmLabel="Delete Account"
        confirmationText="DELETE ACCOUNT"
        onConfirm={handleDeleteAccount}
        isLoading={deleting}
      />
    </div>
  );
}
