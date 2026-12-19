import { Polar } from "@polar-sh/sdk";

// Lazy Polar.sh client supporting sandbox (default) and production environments.

export type PolarServer = "sandbox" | "production";

export function getPolarServer(): PolarServer {
  return process.env.POLAR_SERVER?.trim().toLowerCase() === "production"
    ? "production"
    : "sandbox";
}

export function isPolarConfigured(): boolean {
  return Boolean(process.env.POLAR_ACCESS_TOKEN?.trim());
}

let cachedPolar: Polar | null = null;
let cachedConfigKey: string | null = null;

export function getPolar(): Polar {
  const accessToken = process.env.POLAR_ACCESS_TOKEN?.trim();
  if (!accessToken) {
    throw new Error("Polar billing is not configured. Please set POLAR_ACCESS_TOKEN.");
  }

  const server = getPolarServer();
  const configKey = `${server}:${accessToken}`;

  if (!cachedPolar || cachedConfigKey !== configKey) {
    cachedPolar = new Polar({ accessToken, server });
    cachedConfigKey = configKey;
  }

  return cachedPolar;
}

export const PLANS = {
  monthly: {
    productId: process.env.POLAR_PRODUCT_MONTHLY?.trim() || "",
    name: "Monthly",
    price: 4.99,
    interval: "month" as const,
  },
  annual: {
    productId: process.env.POLAR_PRODUCT_ANNUAL?.trim() || "",
    name: "Annual",
    price: 39.99,
    interval: "year" as const,
    monthlyEquivalent: 3.33,
    savingsLabel: "Save 33%",
  },
} as const;

export type BillingCycle = keyof typeof PLANS;
