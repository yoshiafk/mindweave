"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Delete, Eye, Loader2, Lock } from "lucide-react";
import { MindWeaveMark } from "@/components/brand/mindweave-logo";
import { Button } from "@/components/ui/button";
import { CalmResetDrawer, type CalmResetTab } from "@/components/support/calm-reset-drawer";
import { usePreferences } from "@/hooks/use-preferences";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

export const PIN_UNLOCK_STORAGE_KEY = "mw_pin_unlocked_at";

export function clearPinUnlockSession() {
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(PIN_UNLOCK_STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted webviews.
    }
  }
}

interface PrivacyLockContextValue {
  hasPinLock: boolean;
  isLocked: boolean;
  isScreenHidden: boolean;
  lockNow: () => void;
  toggleScreenHide: () => void;
  openCalmReset: (tab?: CalmResetTab) => void;
  isCalmResetOpen: boolean;
  setCalmResetOpen: (open: boolean) => void;
}

const PrivacyLockContext = createContext<PrivacyLockContextValue | null>(null);

export function useOptionalPrivacyLock() {
  return useContext(PrivacyLockContext);
}

export function usePrivacyLock() {
  const ctx = useContext(PrivacyLockContext);
  if (!ctx) {
    throw new Error("usePrivacyLock must be used within PrivacyLockProvider");
  }
  return ctx;
}

const emptySubscribe = () => () => {};
function useHasHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

const PIN_LISTENERS = new Set<() => void>();
function emitPinStoreChange() {
  PIN_LISTENERS.forEach((cb) => cb());
}

function subscribePinUnlock(callback: () => void) {
  PIN_LISTENERS.add(callback);
  return () => {
    PIN_LISTENERS.delete(callback);
  };
}

function getPinUnlockSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(PIN_UNLOCK_STORAGE_KEY);
  } catch {
    return null;
  }
}

function setPinUnlockTimestamp(ts: number | null) {
  if (typeof window === "undefined") return;
  try {
    if (ts === null) {
      window.sessionStorage.removeItem(PIN_UNLOCK_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(PIN_UNLOCK_STORAGE_KEY, String(ts));
    }
  } catch {
    // Ignore storage access errors.
  }
  emitPinStoreChange();
}

export function PrivacyLockProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hydrated = useHasHydrated();
  const prefersReducedMotion = useReducedMotion();
  const { data: preferences } = usePreferences();

  const isAdminRoute = pathname?.startsWith("/admin") ?? false;
  const hasPinLock = Boolean(preferences?.hasPinLock);
  const timeoutMinutes = preferences?.pinLockTimeoutMinutes ?? 5;
  const uiLang: "en" | "id" = preferences?.preferredLanguage === "id" ? "id" : "en";

  const unlockSnapshot = useSyncExternalStore(
    subscribePinUnlock,
    getPinUnlockSnapshot,
    () => null
  );

  const [isScreenHidden, setIsScreenHidden] = useState(false);
  const [isCalmResetOpen, setCalmResetOpen] = useState(false);
  const [calmResetTab, setCalmResetTab] = useState<CalmResetTab>("breathe");

  // PIN keypad state
  const [enteredPin, setEnteredPin] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);

  const lastActivityRef = useRef<number>(0);
  const hiddenAtRef = useRef<number | null>(null);
  const lastEscapeRef = useRef<number>(0);

  const isLocked = hydrated && !isAdminRoute && hasPinLock && !unlockSnapshot;

  const lockNow = useCallback(() => {
    setEnteredPin("");
    setPinError(null);
    setPinUnlockTimestamp(null);
  }, []);

  const toggleScreenHide = useCallback(() => {
    triggerHaptic("light");
    setIsScreenHidden((prev) => !prev);
  }, []);

  const openCalmReset = useCallback((tab: CalmResetTab = "breathe") => {
    triggerHaptic("light");
    setCalmResetTab(tab);
    setCalmResetOpen(true);
  }, []);

  // Track inactivity timeout and tab/PWA visibility changes.
  useEffect(() => {
    if (!hydrated || !hasPinLock || isAdminRoute || !unlockSnapshot) return;

    lastActivityRef.current = Date.now();

    const markActive = () => {
      lastActivityRef.current = Date.now();
    };

    const handleVisibility = () => {
      if (document.hidden) {
        hiddenAtRef.current = Date.now();
      } else if (hiddenAtRef.current !== null && timeoutMinutes > 0) {
        const elapsed = Date.now() - hiddenAtRef.current;
        hiddenAtRef.current = null;
        if (elapsed >= timeoutMinutes * 60 * 1000) {
          lockNow();
        }
      }
    };

    window.addEventListener("pointerdown", markActive, { passive: true });
    window.addEventListener("keydown", markActive, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    let intervalId: number | null = null;
    if (timeoutMinutes > 0) {
      intervalId = window.setInterval(() => {
        if (Date.now() - lastActivityRef.current >= timeoutMinutes * 60 * 1000) {
          lockNow();
        }
      }, 15_000);
    }

    return () => {
      window.removeEventListener("pointerdown", markActive);
      window.removeEventListener("keydown", markActive);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, [hydrated, hasPinLock, isAdminRoute, unlockSnapshot, timeoutMinutes, lockNow]);

  // Double-Escape shortcut toggles quick-blur hide veil when no dialog is open.
  useEffect(() => {
    if (!hydrated || isAdminRoute) return;

    const handleDoubleEscape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (isLocked || isCalmResetOpen) return;
      if (document.querySelector('[role="dialog"]')) return;

      const now = Date.now();
      if (now - lastEscapeRef.current <= 600) {
        lastEscapeRef.current = 0;
        setIsScreenHidden((prev) => !prev);
      } else {
        lastEscapeRef.current = now;
      }
    };

    window.addEventListener("keydown", handleDoubleEscape);
    return () => window.removeEventListener("keydown", handleDoubleEscape);
  }, [hydrated, isAdminRoute, isLocked, isCalmResetOpen]);

  const submitPin = useCallback(
    async (pin: string) => {
      if (pin.length < 4 || verifying) return;
      setVerifying(true);
      setPinError(null);
      try {
        const res = await fetch("/api/users/me/pin", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin }),
        });
        const data = await res.json();
        if (!res.ok) {
          triggerHaptic("warning");
          setPinError(
            data.message ||
              (uiLang === "id" ? "PIN belum tepat. Coba lagi." : "Incorrect PIN. Try again.")
          );
          setEnteredPin("");
          setShakeCount((c) => c + 1);
          return;
        }
        triggerHaptic("success");
        lastActivityRef.current = Date.now();
        setEnteredPin("");
        setPinError(null);
        setIsScreenHidden(false);
        setPinUnlockTimestamp(Date.now());
      } catch {
        setPinError(
          uiLang === "id"
            ? "Gagal memverifikasi PIN. Periksa koneksi."
            : "Could not verify PIN. Please try again."
        );
      } finally {
        setVerifying(false);
      }
    },
    [verifying, uiLang]
  );

  const handleDigit = useCallback(
    (digit: string) => {
      if (verifying) return;
      triggerHaptic("selection");
      setPinError(null);
      setEnteredPin((prev) => (prev.length < 6 ? prev + digit : prev));
    },
    [verifying]
  );

  const handleBackspace = useCallback(() => {
    if (verifying) return;
    setPinError(null);
    setEnteredPin((prev) => prev.slice(0, -1));
  }, [verifying]);

  const handleClear = useCallback(() => {
    if (verifying) return;
    setPinError(null);
    setEnteredPin("");
  }, [verifying]);

  // Physical keyboard support while PIN overlay is visible.
  useEffect(() => {
    if (!isLocked) return;

    const handleKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === "Enter" && enteredPin.length >= 4) {
        e.preventDefault();
        submitPin(enteredPin);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isLocked, enteredPin, handleDigit, handleBackspace, submitPin]);

  const handleForgotPinSignOut = async () => {
    clearPinUnlockSession();
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <PrivacyLockContext.Provider
      value={{
        hasPinLock,
        isLocked,
        isScreenHidden,
        lockNow,
        toggleScreenHide,
        openCalmReset,
        isCalmResetOpen,
        setCalmResetOpen,
      }}
    >
      {children}

      <CalmResetDrawer
        open={isCalmResetOpen}
        onOpenChange={setCalmResetOpen}
        initialTab={calmResetTab}
      />

      {/* Quick-Blur Hide Screen Veil */}
      <AnimatePresence>
        {isScreenHidden && !isLocked && (
          <motion.div
            key="screen-hide-veil"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[65] bg-background/95 backdrop-blur-2xl flex flex-col items-center justify-center p-6 text-center select-none"
            role="dialog"
            aria-modal="true"
            aria-label={uiLang === "id" ? "Layar disembunyikan" : "Screen hidden"}
          >
            <div className="flex flex-col items-center gap-5 max-w-xs">
              <MindWeaveMark size="lg" />
              <div className="flex flex-col gap-1.5">
                <h2 className="text-xl font-serif font-bold text-brand">
                  {uiLang === "id" ? "Jurnalmu disembunyikan" : "Your journal is tucked away"}
                </h2>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {uiLang === "id"
                    ? "Ketuk tombol di bawah saat kamu siap melanjutkan."
                    : "Tap below when you are ready to come back."}
                </p>
              </div>
              <Button
                onClick={() => {
                  if (hasPinLock) {
                    setIsScreenHidden(false);
                    lockNow();
                  } else {
                    setIsScreenHidden(false);
                  }
                }}
                className="bg-primary hover:bg-brand-hover text-primary-foreground rounded-full px-6 h-11 text-xs font-medium gap-2 shadow-sm"
              >
                <Eye aria-hidden="true" className="w-4 h-4" />
                {hasPinLock
                  ? uiLang === "id"
                    ? "Buka dengan PIN"
                    : "Unlock with PIN"
                  : uiLang === "id"
                    ? "Tampilkan Kembali"
                    : "Show Journal"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PIN Lock Full-Screen Overlay */}
      <AnimatePresence>
        {isLocked && (
          <motion.div
            key="pin-lock-overlay"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[70] bg-background flex flex-col items-center justify-center p-6 select-none"
            role="dialog"
            aria-modal="true"
            aria-label={uiLang === "id" ? "Kunci PIN Jurnal" : "Journal PIN Lock"}
          >
            <div className="w-full max-w-xs flex flex-col items-center gap-6">
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="mb-1">
                  <MindWeaveMark size="md" />
                </div>
                <div className="flex items-center gap-1.5 text-brand">
                  <Lock aria-hidden="true" className="w-4 h-4" />
                  <h2 className="text-xl font-serif font-bold">
                    {uiLang === "id" ? "Masukkan PIN" : "Enter your PIN"}
                  </h2>
                </div>
                <p className="text-xs text-muted-foreground">
                  {uiLang === "id"
                    ? "Ruang pribadimu terkunci dengan aman."
                    : "Your private space is safely locked."}
                </p>
              </div>

              {/* 4-6 digit dots */}
              <motion.div
                key={shakeCount}
                animate={
                  shakeCount > 0 && !prefersReducedMotion
                    ? { x: [0, -8, 8, -5, 5, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.35 }}
                className="flex items-center justify-center gap-3 h-8"
                aria-live="polite"
                aria-label={`${enteredPin.length} digits entered`}
              >
                {[0, 1, 2, 3, 4, 5].map((index) => {
                  const filled = index < enteredPin.length;
                  const optional = index >= 4 && !filled;
                  return (
                    <span
                      key={index}
                      className={cn(
                        "rounded-full transition-all duration-150",
                        filled
                          ? "w-3.5 h-3.5 bg-brand scale-105"
                          : optional
                            ? "w-2.5 h-2.5 border border-dashed border-muted-foreground/40"
                            : "w-3 h-3 border-2 border-muted-foreground/50"
                      )}
                    />
                  );
                })}
              </motion.div>

              {pinError && (
                <p
                  role="alert"
                  className="text-xs text-destructive text-center font-medium -mt-2"
                >
                  {pinError}
                </p>
              )}

              {/* Tactile numeric keypad */}
              <div className="grid grid-cols-3 gap-3 w-full">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => handleDigit(digit)}
                    disabled={verifying}
                    className="h-14 rounded-2xl bg-surface-card border border-border text-lg font-serif font-semibold text-foreground hover:bg-brand-soft/60 hover:border-brand/40 active:scale-95 transition-all touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={verifying || enteredPin.length === 0}
                  className="h-14 rounded-2xl text-xs font-medium text-muted-foreground hover:bg-muted active:scale-95 transition-all touch-manipulation disabled:opacity-40"
                >
                  {uiLang === "id" ? "Hapus" : "Clear"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDigit("0")}
                  disabled={verifying}
                  className="h-14 rounded-2xl bg-surface-card border border-border text-lg font-serif font-semibold text-foreground hover:bg-brand-soft/60 hover:border-brand/40 active:scale-95 transition-all touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handleBackspace}
                  disabled={verifying || enteredPin.length === 0}
                  aria-label={uiLang === "id" ? "Hapus satu angka" : "Backspace"}
                  className="h-14 rounded-2xl flex items-center justify-center text-muted-foreground hover:bg-muted active:scale-95 transition-all touch-manipulation disabled:opacity-40"
                >
                  <Delete aria-hidden="true" className="w-5 h-5" />
                </button>
              </div>

              <Button
                onClick={() => submitPin(enteredPin)}
                disabled={enteredPin.length < 4 || verifying}
                className="w-full h-11 rounded-full bg-primary hover:bg-brand-hover text-primary-foreground text-xs font-medium gap-2 shadow-sm disabled:opacity-50"
              >
                {verifying && <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />}
                {uiLang === "id" ? "Buka Jurnal" : "Unlock Journal"}
              </Button>

              <button
                type="button"
                onClick={handleForgotPinSignOut}
                className="text-xs text-muted-foreground hover:text-brand underline underline-offset-4 transition-colors min-h-11 px-3"
              >
                {uiLang === "id"
                  ? "Lupa PIN? Keluar untuk mengatur ulang"
                  : "Forgot PIN? Sign out to reset"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PrivacyLockContext.Provider>
  );
}
