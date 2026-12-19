import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    include: ["src/__tests__/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov", "json-summary"],
      reportsDirectory: "coverage",
      include: ["src/lib/**/*.ts", "src/config/**/*.ts"],
      exclude: [
        "src/lib/prisma.ts",
        "src/lib/auth.ts",
        "src/lib/auth.config.ts",
        "src/lib/ai/**",
        "src/lib/rate-limit.ts",
        "src/lib/polar.ts",
        "src/lib/audit.ts",
        "src/lib/milestones.ts",
        "**/*.d.ts",
      ],
    },
  },
});
