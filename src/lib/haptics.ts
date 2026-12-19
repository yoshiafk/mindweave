export type HapticStyle = "light" | "selection" | "success" | "warning";

const VIBRATE_PATTERNS: Record<HapticStyle, number | number[]> = {
  light: 10,
  selection: 12,
  success: [10, 35, 14],
  warning: [18, 30, 18],
};

let iosHapticLabel: HTMLLabelElement | null = null;

function isReducedMotionPreferred(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isIosTouchDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isAppleMobile = /iPhone|iPad|iPod/i.test(ua);
  const isIpadDesktopUa =
    /Macintosh/i.test(ua) && typeof navigator.maxTouchPoints === "number" && navigator.maxTouchPoints > 1;
  return isAppleMobile || isIpadDesktopUa;
}

/**
 * Lazily mounts a hidden iOS 18+ switch input inside a label. Clicking the label
 * synchronously inside a user gesture triggers a subtle native Taptic Engine tap
 * on Safari and Home Screen PWAs where navigator.vibrate is unavailable.
 */
function ensureIosHapticLabel(): HTMLLabelElement | null {
  if (typeof document === "undefined" || !document.body) return null;
  if (iosHapticLabel && document.body.contains(iosHapticLabel)) {
    return iosHapticLabel;
  }

  const label = document.createElement("label");
  label.setAttribute("data-mindweave-haptic", "true");
  label.setAttribute("aria-hidden", "true");
  label.style.cssText =
    "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden;clip-path:inset(50%);top:-9999px;left:-9999px;";

  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  input.setAttribute("aria-hidden", "true");
  input.tabIndex = -1;

  label.appendChild(input);
  document.body.appendChild(label);
  iosHapticLabel = label;
  return label;
}

/**
 * Fires a subtle cross-platform tactile cue inside a user gesture handler.
 * Uses navigator.vibrate on Android/supporting browsers, falls back to the
 * iOS 18+ switch-label Taptic Engine tap on iPhone/iPad, and no-ops silently
 * on desktop, SSR, or when prefers-reduced-motion is enabled.
 */
export function triggerHaptic(style: HapticStyle = "light"): boolean {
  if (typeof window === "undefined" || isReducedMotionPreferred()) {
    return false;
  }

  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(VIBRATE_PATTERNS[style]);
      return true;
    }

    if (isIosTouchDevice()) {
      const label = ensureIosHapticLabel();
      if (label) {
        label.click();
        return true;
      }
    }
  } catch {
    // Gracefully ignore restricted vibration/Taptic environments.
  }

  return false;
}

/**
 * Resets cached hidden switch node (intended for unit tests).
 */
export function __resetHapticStateForTests(): void {
  iosHapticLabel = null;
}
