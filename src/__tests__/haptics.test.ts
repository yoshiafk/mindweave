import { afterEach, describe, expect, it, vi } from "vitest";
import { __resetHapticStateForTests, triggerHaptic } from "@/lib/haptics";

function stubEnvironment(options: {
  reducedMotion?: boolean;
  vibrate?: ((pattern: number | number[]) => boolean) | undefined;
  userAgent?: string;
  maxTouchPoints?: number;
}) {
  const clickSpy = vi.fn();
  const appended: unknown[] = [];

  const fakeLabel = {
    style: { cssText: "" },
    setAttribute: vi.fn(),
    appendChild: vi.fn(),
    click: clickSpy,
  };
  const fakeInput = {
    type: "",
    tabIndex: 0,
    setAttribute: vi.fn(),
  };

  vi.stubGlobal("window", {
    matchMedia: vi.fn(() => ({ matches: Boolean(options.reducedMotion) })),
  });
  vi.stubGlobal("navigator", {
    userAgent: options.userAgent ?? "Mozilla/5.0 (Linux; Android 14)",
    maxTouchPoints: options.maxTouchPoints ?? 0,
    ...(options.vibrate ? { vibrate: options.vibrate } : {}),
  });
  vi.stubGlobal("document", {
    body: {
      contains: vi.fn(() => false),
      appendChild: vi.fn((node: unknown) => {
        appended.push(node);
      }),
    },
    createElement: vi.fn((tag: string) => (tag === "label" ? fakeLabel : fakeInput)),
  });

  return { clickSpy, appended, fakeInput };
}

afterEach(() => {
  __resetHapticStateForTests();
  vi.unstubAllGlobals();
});

describe("triggerHaptic", () => {
  it("fires navigator.vibrate patterns on Android/supporting browsers", () => {
    const vibrate = vi.fn(() => true);
    stubEnvironment({ vibrate });

    expect(triggerHaptic("light")).toBe(true);
    expect(vibrate).toHaveBeenCalledWith(10);

    expect(triggerHaptic("success")).toBe(true);
    expect(vibrate).toHaveBeenCalledWith([10, 35, 14]);
  });

  it("suppresses haptics when prefers-reduced-motion is enabled", () => {
    const vibrate = vi.fn(() => true);
    stubEnvironment({ vibrate, reducedMotion: true });

    expect(triggerHaptic("selection")).toBe(false);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it("uses the iOS 18+ switch-label Taptic Engine fallback on iPhone", () => {
    const { clickSpy, appended, fakeInput } = stubEnvironment({
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X)",
      maxTouchPoints: 5,
    });

    expect(triggerHaptic("selection")).toBe(true);
    expect(fakeInput.setAttribute).toHaveBeenCalledWith("switch", "");
    expect(appended).toHaveLength(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it("no-ops silently on desktop browsers without vibrate", () => {
    const { clickSpy } = stubEnvironment({
      userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)",
      maxTouchPoints: 0,
    });

    expect(triggerHaptic("light")).toBe(false);
    expect(clickSpy).not.toHaveBeenCalled();
  });
});
