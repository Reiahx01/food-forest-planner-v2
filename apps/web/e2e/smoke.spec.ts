import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Route list mirrors the registry. `pnpm check:modules` keeps registry.ts in
 * sync with the modules on disk, so this list only changes when modules do.
 */
const MODULE_ROUTES = [
  "/",
  "/modules/site-map",
  "/modules/plants",
  "/modules/companions",
  "/modules/earthworks",
  "/modules/succession",
  "/modules/lunar",
];

test.describe("module smoke and accessibility", () => {
  for (const route of MODULE_ROUTES) {
    test(`${route} loads and passes axe`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();

      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter((violation) =>
        ["critical", "serious"].includes(violation.impact ?? ""),
      );
      expect(
        blocking.map((violation) => `${violation.id}: ${violation.help}`),
        `${route} axe violations`,
      ).toEqual([]);
    });
  }
});
