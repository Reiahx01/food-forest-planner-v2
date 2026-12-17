import { defineConfig } from "vitest/config";

// One Vitest run covers every workspace package and every module's tests.
// Modules and packages import each other with relative paths, so no aliases
// are required here. CSS is stubbed; tests only exercise logic and manifests.
export default defineConfig({
  test: {
    environment: "node",
    css: false,
    include: [
      "packages/*/src/**/*.test.ts",
      "packages/*/tests/**/*.test.ts",
      "modules/**/*.test.ts",
      "apps/*/src/**/*.test.ts",
    ],
  },
});
