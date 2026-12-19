import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ default: {} }));

import { hasAllPermissions, hasPermission } from "@/lib/auth-helpers";
import {
  FREE_PERMISSIONS,
  MASTER_PERMISSIONS,
  PERMISSIONS,
  PREMIUM_PERMISSIONS,
} from "@/config/permissions";

describe("permission helpers", () => {
  it("checks single and combined permissions accurately", () => {
    expect(hasPermission(FREE_PERMISSIONS, PERMISSIONS.WRITE_ENTRY)).toBe(true);
    expect(hasPermission(FREE_PERMISSIONS, PERMISSIONS.ADMIN_ACCESS)).toBe(false);

    expect(
      hasAllPermissions(PREMIUM_PERMISSIONS, [
        PERMISSIONS.EXPORT_DATA,
        PERMISSIONS.GENERATE_MONTHLY_REPORT,
      ])
    ).toBe(true);
    expect(
      hasAllPermissions(PREMIUM_PERMISSIONS, [PERMISSIONS.EXPORT_DATA, PERMISSIONS.ADMIN_ACCESS])
    ).toBe(false);
    expect(hasPermission(MASTER_PERMISSIONS, PERMISSIONS.ADMIN_ACCESS)).toBe(true);
  });
});
