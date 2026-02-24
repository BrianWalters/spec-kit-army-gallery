import { test, expect } from "playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Admin Logout Flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/admin/login");
    await page.fill('input[name="username"]', "test-admin");
    await page.fill('input[name="password"]', "password");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin$/);
  });

  test("POST to /admin/logout redirects to /admin/login", async ({
    page,
  }) => {
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("after logout, /admin redirects to /admin/login", async ({ page }) => {
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin\/login/);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("all visited routes pass axe-core accessibility checks", async ({
    page,
  }) => {
    const adminResults = await new AxeBuilder({ page }).analyze();
    expect(adminResults.violations).toEqual([]);

    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin\/login/);

    const loginResults = await new AxeBuilder({ page }).analyze();
    expect(loginResults.violations).toEqual([]);
  });
});
