import { beforeEach, describe, expect, it, vi } from "vitest";
import bcrypt from "bcryptjs";

const { mockPrisma, mockRequireAuth, mockLogAudit, mockCheckPinRateLimit } = vi.hoisted(() => ({
  mockPrisma: {
    userPreference: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
      update: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
    auditLog: {
      count: vi.fn(),
    },
  },
  mockRequireAuth: vi.fn(),
  mockLogAudit: vi.fn(),
  mockCheckPinRateLimit: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({ default: mockPrisma }));
vi.mock("@/lib/auth-helpers", () => ({ requireAuth: mockRequireAuth }));
vi.mock("@/lib/audit", () => ({ logAudit: mockLogAudit }));
vi.mock("@/lib/rate-limit", () => ({ checkPinRateLimit: mockCheckPinRateLimit }));

import { hashPin, isValidPinFormat, verifyPin } from "@/lib/pin-lock";
import { DELETE, POST, PUT } from "@/app/api/users/me/pin/route";
import { GET as GET_PREFS, PUT as PUT_PREFS } from "@/app/api/preferences/route";

function expectRes(res: Response | undefined): Response {
  expect(res).toBeDefined();
  return res as Response;
}

describe("pin-lock crypto helpers", () => {
  it("validates 4 to 6 ASCII digits strictly", () => {
    expect(isValidPinFormat("1234")).toBe(true);
    expect(isValidPinFormat("009911")).toBe(true);
    expect(isValidPinFormat("123")).toBe(false);
    expect(isValidPinFormat("1234567")).toBe(false);
    expect(isValidPinFormat("12a4")).toBe(false);
    expect(isValidPinFormat("")).toBe(false);
  });

  it("hashes with random salt so identical PINs yield different digests", () => {
    const first = hashPin("2580");
    const second = hashPin("2580");
    expect(first).not.toBe(second);
    expect(first.startsWith("scrypt$")).toBe(true);
    expect(verifyPin("2580", first)).toBe(true);
    expect(verifyPin("2580", second)).toBe(true);
    expect(verifyPin("2581", first)).toBe(false);
  });

  it("fails safely on malformed or missing hashes", () => {
    expect(verifyPin("1234", null)).toBe(false);
    expect(verifyPin("1234", undefined)).toBe(false);
    expect(verifyPin("1234", "plaintext")).toBe(false);
    expect(verifyPin("1234", "scrypt$zz$zz")).toBe(false);
    expect(verifyPin("1234", "scrypt$0011223344556677$deadbeef")).toBe(false);
    expect(verifyPin("bad", hashPin("1234"))).toBe(false);
  });
});

describe("/api/users/me/pin routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireAuth.mockResolvedValue({ user: { id: "7" } });
    mockCheckPinRateLimit.mockResolvedValue({ success: true, remaining: 4 });
    mockPrisma.auditLog.count.mockResolvedValue(0);
  });

  it("sets a new PIN when none exists", async () => {
    mockPrisma.userPreference.findUnique.mockResolvedValue(null);
    mockPrisma.userPreference.upsert.mockResolvedValue({ pinLockTimeoutMinutes: 5 });

    const req = new Request("http://localhost/api/users/me/pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: "4829" }),
    });
    const res = expectRes(await POST(req));
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.hasPinLock).toBe(true);

    const savedHash = mockPrisma.userPreference.upsert.mock.calls[0][0].update.pinHash;
    expect(verifyPin("4829", savedHash)).toBe(true);
    expect(mockLogAudit).toHaveBeenCalledWith(
      expect.objectContaining({ action: "pin_lock_updated", status: "success" })
    );
  });

  it("rejects changing an existing PIN when currentPin is wrong", async () => {
    mockPrisma.userPreference.findUnique.mockResolvedValue({
      pinHash: hashPin("1111"),
      pinLockTimeoutMinutes: 5,
    });

    const req = new Request("http://localhost/api/users/me/pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: "2222", currentPin: "9999" }),
    });
    const res = expectRes(await POST(req));

    expect(res.status).toBe(401);
    expect(mockLogAudit).toHaveBeenCalledWith(
      expect.objectContaining({ action: "pin_verify_failed", status: "failed" })
    );
  });

  it("verifies a valid PIN and returns 401 on wrong PIN", async () => {
    mockPrisma.userPreference.findUnique.mockResolvedValue({
      pinHash: hashPin("6543"),
    });

    const okRes = expectRes(await PUT(
      new Request("http://localhost/api/users/me/pin", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: "6543" }),
      })
    ));
    expect(okRes.status).toBe(200);

    const badRes = expectRes(await PUT(
      new Request("http://localhost/api/users/me/pin", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: "0000" }),
      })
    ));
    expect(badRes.status).toBe(401);
  });

  it("returns 429 when Redis rate limit is exceeded", async () => {
    mockCheckPinRateLimit.mockResolvedValue({ success: false, remaining: 0 });

    const res = expectRes(await PUT(
      new Request("http://localhost/api/users/me/pin", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: "1234" }),
      })
    ));
    expect(res.status).toBe(429);
  });

  it("enforces DB audit fallback rate limit when Redis is unavailable", async () => {
    mockCheckPinRateLimit.mockResolvedValue(null);
    mockPrisma.auditLog.count.mockResolvedValue(5);

    const res = expectRes(await PUT(
      new Request("http://localhost/api/users/me/pin", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: "1234" }),
      })
    ));
    expect(res.status).toBe(429);
  });

  it("disables PIN lock using account password recovery", async () => {
    mockPrisma.userPreference.findUnique.mockResolvedValue({
      pinHash: hashPin("4321"),
    });
    const passwordHash = await bcrypt.hash("MySecretPass1!", 4);
    mockPrisma.user.findUnique.mockResolvedValue({ passwordHash });
    mockPrisma.userPreference.update.mockResolvedValue({});

    const res = expectRes(await DELETE(
      new Request("http://localhost/api/users/me/pin", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountPassword: "MySecretPass1!" }),
      })
    ));
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.data.hasPinLock).toBe(false);
    expect(mockPrisma.userPreference.update).toHaveBeenCalledWith({
      where: { userId: 7 },
      data: { pinHash: null },
    });
  });
});

describe("/api/preferences never exposes pinHash", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireAuth.mockResolvedValue({ user: { id: "7" } });
  });

  it("strips pinHash and exposes hasPinLock boolean on GET and PUT", async () => {
    const mockRow = {
      id: 1,
      userId: 7,
      theme: "light",
      pinHash: "scrypt$secret$hash",
      pinLockTimeoutMinutes: 5,
      safetyPlan: null,
    };
    mockPrisma.userPreference.upsert.mockResolvedValue(mockRow);

    const getRes = expectRes(await GET_PREFS());
    const getJson = await getRes.json();
    expect(getJson.data.hasPinLock).toBe(true);
    expect("pinHash" in getJson.data).toBe(false);

    const putRes = expectRes(await PUT_PREFS(
      new Request("http://localhost/api/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinLockTimeoutMinutes: 15 }),
      })
    ));
    const putJson = await putRes.json();
    expect(putJson.data.hasPinLock).toBe(true);
    expect("pinHash" in putJson.data).toBe(false);
  });
});
