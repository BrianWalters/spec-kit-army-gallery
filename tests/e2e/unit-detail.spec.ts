import { test, expect } from "playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function login(page: import("playwright/test").Page) {
  await page.goto("/admin/login");
  await page.fill('input[name="username"]', "test-admin");
  await page.fill('input[name="password"]', "password");
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/admin$/);
}

test.describe("Unit Detail Page", () => {
  test("displays unit name as heading", async ({ page }) => {
    await page.goto("/unit/space-marine");
    await expect(page.locator("h1")).toHaveText("Space Marine");
  });

  test("sets browser title to unit name", async ({ page }) => {
    await page.goto("/unit/space-marine");
    await expect(page).toHaveTitle("Space Marine");
  });

  test("characteristics table shows correct headers and values", async ({
    page,
  }) => {
    await page.goto("/unit/space-marine");
    const table = page.locator(".unit-characteristics-table");
    await expect(table).toBeVisible();

    const headers = table.locator("th");
    await expect(headers).toHaveText(["M", "T", "Sv", "W", "LD", "OC"]);

    const cells = table.locator("td");
    await expect(cells).toHaveText(["6", "4", "3", "2", "6", "1"]);
  });

  test("shows Inv column when unit has invulnerability save", async ({
    page,
  }) => {
    await page.goto("/unit/terminator");
    const table = page.locator(".unit-characteristics-table");

    const headers = table.locator("th");
    await expect(headers).toHaveText(["M", "T", "Sv", "W", "LD", "OC", "Inv"]);

    const cells = table.locator("td");
    await expect(cells).toHaveText(["5", "5", "2", "3", "6", "1", "4"]);
  });

  test("hides Inv column when unit has no invulnerability save", async ({
    page,
  }) => {
    await page.goto("/unit/guardsman");
    const headers = page.locator(".unit-characteristics-table th");
    await expect(headers).toHaveCount(6);
    await expect(headers).toHaveText(["M", "T", "Sv", "W", "LD", "OC"]);
  });

  test("shows description when present", async ({ page }) => {
    await page.goto("/unit/space-marine");
    const description = page.locator(".unit-detail__description");
    await expect(description).toBeVisible();
    await expect(description).toHaveText(
      "A stalwart defender of the Imperium."
    );
  });

  test("hides description when not present", async ({ page }) => {
    await page.goto("/unit/guardsman");
    const description = page.locator(".unit-detail__description");
    await expect(description).toHaveCount(0);
  });

  test("breadcrumb displays with correct links", async ({ page }) => {
    await page.goto("/unit/space-marine");
    const nav = page.locator('nav[aria-label="Breadcrumb"]');
    await expect(nav).toBeVisible();

    const homeLink = nav.locator('a[href="/"]');
    await expect(homeLink).toHaveText("Home");

    const unitsLink = nav.locator('a[href="/units"]');
    await expect(unitsLink).toHaveText("Units");

    const current = nav.locator('[aria-current="page"]');
    await expect(current).toHaveText("Space Marine");
  });

  test("non-existent slug returns 404", async ({ page }) => {
    const response = await page.goto("/unit/non-existent-slug");
    expect(response?.status()).toBe(404);
  });

  test("unit detail page passes axe-core accessibility checks", async ({
    page,
  }) => {
    await page.goto("/unit/space-marine");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("unit detail page with Inv column passes accessibility checks", async ({
    page,
  }) => {
    await page.goto("/unit/terminator");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe("Admin Dashboard View Link", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("unit table includes a View link for each unit", async ({ page }) => {
    const viewLinks = page.locator(".unit-table__view-link");
    await expect(viewLinks).not.toHaveCount(0);

    const rows = page.locator(".unit-table__row");
    const rowCount = await rows.count();
    await expect(viewLinks).toHaveCount(rowCount);
  });

  test("View link href points to /unit/{slug}", async ({ page }) => {
    const firstViewLink = page.locator(".unit-table__view-link").first();
    const href = await firstViewLink.getAttribute("href");
    expect(href).toMatch(/^\/unit\/[a-z0-9-]+$/);
  });

  test("clicking View link navigates to the unit detail page", async ({
    page,
  }) => {
    const firstViewLink = page.locator(".unit-table__view-link").first();
    const href = await firstViewLink.getAttribute("href");
    await firstViewLink.click();

    await expect(page).toHaveURL(href!);
    await expect(page.locator("h1")).toBeVisible();
  });

  test("admin dashboard with View column passes axe-core accessibility checks", async ({
    page,
  }) => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
