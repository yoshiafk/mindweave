"use client";

import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { KeyRound, Loader2, Lock, LockOpen, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PIN_LOCK_TIMEOUTS, type UserPreferencesData } from "@/types";
import type { UpdatePreferencesInput } from "@/lib/validators/preferences";
import { PIN_UNLOCK_STORAGE_KEY } from "@/components/layout/privacy-lock-provider";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

interface PrivacyLockSettingsProps {
  preferences: UserPreferencesData;
  onUpdate: (patch: UpdatePreferencesInput) => void;
}

type Mode = "idle" | "set" | "change" | "disable";

export function PrivacyLockSettings({
  preferences,
  onUpdate,
}: PrivacyLockSettingsProps) {
  const queryClient = useQueryClient();
  const uiLang: "en" | "id" = preferences.preferredLanguage === "id" ? "id" : "en";
  const hasPinLock = Boolean(preferences.hasPinLock);
  const timeoutMinutes = preferences.pinLockTimeoutMinutes ?? 5;

  const [mode, setMode] = useState<Mode>("idle");
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [usePasswordRecovery, setUsePasswordRecovery] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setMode("idle");
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
    setAccountPassword("");
    setUsePasswordRecovery(false);
    setError(null);
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\d{4,6}$/.test(newPin)) {
      setError(
        uiLang === "id"
          ? "PIN harus terdiri dari 4 sampai 6 angka."
          : "PIN must be 4 to 6 digits."
      );
      return;
    }
    if (newPin !== confirmPin) {
      setError(
        uiLang === "id"
          ? "Konfirmasi PIN belum cocok."
          : "Confirmation PIN does not match."
      );
      return;
    }
    if (hasPinLock && !/^\d{4,6}$/.test(currentPin)) {
      setError(
        uiLang === "id"
          ? "Masukkan PIN saat ini."
          : "Enter your current PIN."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/users/me/pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pin: newPin,
          ...(hasPinLock ? { currentPin } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Could not save PIN.");
        return;
      }
      // Keep the user unlocked for the current session right after setting a PIN.
      try {
        window.sessionStorage.setItem(PIN_UNLOCK_STORAGE_KEY, String(Date.now()));
      } catch {
        // Ignore storage errors.
      }
      triggerHaptic("success");
      await queryClient.invalidateQueries({ queryKey: ["preferences"] });
      toast.success(
        hasPinLock
          ? uiLang === "id"
            ? "PIN jurnal diperbarui."
            : "Journal PIN updated."
          : uiLang === "id"
            ? "Kunci PIN jurnal aktif."
            : "Journal PIN lock enabled."
      );
      resetForm();
    } catch {
      setError(
        uiLang === "id"
          ? "Gagal menyimpan PIN. Coba lagi."
          : "Could not save PIN. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDisablePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (usePasswordRecovery ? !accountPassword : !/^\d{4,6}$/.test(currentPin)) {
      setError(
        usePasswordRecovery
          ? uiLang === "id"
            ? "Masukkan kata sandi akunmu."
            : "Enter your account password."
          : uiLang === "id"
            ? "Masukkan PIN saat ini."
            : "Enter your current PIN."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/users/me/pin", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          usePasswordRecovery ? { accountPassword } : { currentPin }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Could not turn off PIN lock.");
        return;
      }
      try {
        window.sessionStorage.removeItem(PIN_UNLOCK_STORAGE_KEY);
      } catch {
        // Ignore storage errors.
      }
      triggerHaptic("light");
      await queryClient.invalidateQueries({ queryKey: ["preferences"] });
      toast.success(
        uiLang === "id"
          ? "Kunci PIN jurnal dimatikan."
          : "Journal PIN lock turned off."
      );
      resetForm();
    } catch {
      setError(
        uiLang === "id"
          ? "Gagal mematikan PIN. Coba lagi."
          : "Could not turn off PIN lock."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getTimeoutLabel = (minutes: number) => {
    if (minutes === 0) return uiLang === "id" ? "Manual" : "Manual";
    return uiLang === "id" ? `${minutes} mnt` : `${minutes} min`;
  };

  return (
    <div className="px-4 py-3.5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Lock aria-hidden="true" className="w-4 h-4 text-brand mt-0.5 shrink-0" />
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium">
                {uiLang === "id" ? "Kunci PIN Jurnal" : "Journal PIN Lock"}
              </span>
              <span
                className={cn(
                  "text-[10px] font-semibold px-2 py-0.5 rounded-md border",
                  hasPinLock
                    ? "bg-success/10 text-success border-success/25"
                    : "bg-muted text-muted-foreground border-border"
                )}
              >
                {hasPinLock
                  ? uiLang === "id"
                    ? "Aktif"
                    : "Active"
                  : uiLang === "id"
                    ? "Nonaktif"
                    : "Off"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {uiLang === "id"
                ? "Tambahkan PIN 4 sampai 6 angka saat jurnal ditinggalkan atau dibuka di perangkat bersama."
                : "Protect your writing with a 4 to 6 digit PIN on shared devices or when stepping away."}
            </p>
          </div>
        </div>
      </div>

      {/* Action buttons in idle mode */}
      {mode === "idle" && (
        <div className="flex flex-wrap gap-2 pl-7">
          {!hasPinLock ? (
            <Button
              type="button"
              size="sm"
              onClick={() => setMode("set")}
              className="bg-primary hover:bg-brand-hover text-primary-foreground rounded-xl h-9 px-3.5 text-xs gap-1.5"
            >
              <ShieldCheck aria-hidden="true" className="w-3.5 h-3.5" />
              {uiLang === "id" ? "Atur PIN" : "Set PIN"}
            </Button>
          ) : (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setMode("change")}
                className="rounded-xl h-9 px-3.5 text-xs gap-1.5"
              >
                <KeyRound aria-hidden="true" className="w-3.5 h-3.5" />
                {uiLang === "id" ? "Ganti PIN" : "Change PIN"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setMode("disable")}
                className="rounded-xl h-9 px-3.5 text-xs text-destructive hover:text-destructive hover:bg-destructive/10 gap-1.5"
              >
                <LockOpen aria-hidden="true" className="w-3.5 h-3.5" />
                {uiLang === "id" ? "Matikan PIN" : "Turn Off PIN"}
              </Button>
            </>
          )}
        </div>
      )}

      {/* Set / Change PIN form */}
      {(mode === "set" || mode === "change") && (
        <form onSubmit={handleSavePin} className="pl-7 flex flex-col gap-3 pt-1">
          {hasPinLock && (
            <div className="flex flex-col gap-1">
              <label htmlFor="pin-current" className="text-xs font-medium text-foreground">
                {uiLang === "id" ? "PIN Saat Ini" : "Current PIN"}
              </label>
              <Input
                id="pin-current"
                type="password"
                inputMode="numeric"
                maxLength={6}
                autoComplete="off"
                value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ""))}
                placeholder="••••"
                className="h-10 rounded-xl max-w-[200px]"
              />
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex flex-col gap-1 flex-1">
              <label htmlFor="pin-new" className="text-xs font-medium text-foreground">
                {uiLang === "id" ? "PIN Baru (4 sampai 6 angka)" : "New PIN (4 to 6 digits)"}
              </label>
              <Input
                id="pin-new"
                type="password"
                inputMode="numeric"
                maxLength={6}
                autoComplete="new-password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
                placeholder="••••"
                className="h-10 rounded-xl"
              />
            </div>
            <div className="flex flex-col gap-1 flex-1">
              <label htmlFor="pin-confirm" className="text-xs font-medium text-foreground">
                {uiLang === "id" ? "Konfirmasi PIN" : "Confirm PIN"}
              </label>
              <Input
                id="pin-confirm"
                type="password"
                inputMode="numeric"
                maxLength={6}
                autoComplete="new-password"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
                placeholder="••••"
                className="h-10 rounded-xl"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs text-destructive font-medium">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2">
            <Button
              type="submit"
              size="sm"
              disabled={submitting}
              className="bg-primary hover:bg-brand-hover text-primary-foreground rounded-xl h-9 px-4 text-xs gap-1.5"
            >
              {submitting && <Loader2 aria-hidden="true" className="w-3.5 h-3.5 animate-spin" />}
              {uiLang === "id" ? "Simpan PIN" : "Save PIN"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={submitting}
              onClick={resetForm}
              className="rounded-xl h-9 px-3 text-xs"
            >
              {uiLang === "id" ? "Batal" : "Cancel"}
            </Button>
          </div>
        </form>
      )}

      {/* Disable PIN form */}
      {mode === "disable" && (
        <form onSubmit={handleDisablePin} className="pl-7 flex flex-col gap-3 pt-1">
          {!usePasswordRecovery ? (
            <div className="flex flex-col gap-1">
              <label htmlFor="pin-disable" className="text-xs font-medium text-foreground">
                {uiLang === "id" ? "Masukkan PIN saat ini" : "Enter current PIN"}
              </label>
              <Input
                id="pin-disable"
                type="password"
                inputMode="numeric"
                maxLength={6}
                autoComplete="off"
                value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ""))}
                placeholder="••••"
                className="h-10 rounded-xl max-w-[200px]"
              />
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              <label htmlFor="pin-password" className="text-xs font-medium text-foreground">
                {uiLang === "id" ? "Kata sandi akun" : "Account password"}
              </label>
              <Input
                id="pin-password"
                type="password"
                autoComplete="current-password"
                value={accountPassword}
                onChange={(e) => setAccountPassword(e.target.value)}
                placeholder="••••••••"
                className="h-10 rounded-xl max-w-[260px]"
              />
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setError(null);
              setUsePasswordRecovery((prev) => !prev);
            }}
            className="text-[11px] text-brand hover:underline text-left w-fit"
          >
            {usePasswordRecovery
              ? uiLang === "id"
                ? "Gunakan PIN saat ini"
                : "Use current PIN instead"
              : uiLang === "id"
                ? "Lupa PIN? Gunakan kata sandi akun"
                : "Forgot PIN? Use account password"}
          </button>

          {error && (
            <p role="alert" className="text-xs text-destructive font-medium">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2">
            <Button
              type="submit"
              size="sm"
              variant="destructive"
              disabled={submitting}
              className="rounded-xl h-9 px-4 text-xs gap-1.5"
            >
              {submitting && <Loader2 aria-hidden="true" className="w-3.5 h-3.5 animate-spin" />}
              {uiLang === "id" ? "Matikan PIN" : "Turn Off PIN"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={submitting}
              onClick={resetForm}
              className="rounded-xl h-9 px-3 text-xs"
            >
              {uiLang === "id" ? "Batal" : "Cancel"}
            </Button>
          </div>
        </form>
      )}

      {/* Auto-lock timeout selector (only when PIN is enabled) */}
      {hasPinLock && (
        <div className="pl-7 pt-2 border-t border-border/50 flex flex-col gap-2">
          <span className="text-xs font-medium text-foreground">
            {uiLang === "id" ? "Kunci otomatis setelah tidak aktif" : "Auto-lock after inactivity"}
          </span>
          <div className="grid grid-cols-4 gap-2 max-w-sm">
            {PIN_LOCK_TIMEOUTS.map((minutes) => {
              const active = timeoutMinutes === minutes;
              return (
                <button
                  key={minutes}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    triggerHaptic("selection");
                    onUpdate({ pinLockTimeoutMinutes: minutes });
                  }}
                  className={cn(
                    "min-h-9 px-2 rounded-xl border text-[11px] font-medium transition-colors touch-manipulation",
                    active
                      ? "bg-brand-soft border-brand text-brand"
                      : "border-border text-muted-foreground hover:border-brand/40"
                  )}
                >
                  {getTimeoutLabel(minutes)}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
