import { test, expect } from "playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Admin Login Flow", () => {
  test("visiting /admin redirects to /admin/login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("valid login redirects to /admin", async ({ page }) => {
    await page.goto("/admin/login");

    await page.fill('input[name="username"]', "test-admin");
    await page.fill('input[name="password"]', "password");
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.locator("h1")).toContainText("Welcome");
  });

  test("invalid credentials show a generic error", async ({ page }) => {
    await page.goto("/admin/login");

    await page.fill('input[name="username"]', "test-admin");
    await page.fill('input[name="password"]', "wrong-password");
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.locator('[role="alert"]')).toBeVisible();
  });

  test("/admin/login page passes axe-core accessibility checks", async ({
    page,
  }) => {
    await page.goto("/admin/login");

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
