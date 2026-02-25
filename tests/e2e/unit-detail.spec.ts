import { test, expect } from "playwright/test";
import AxeBuilder from "@axe-core/playwright";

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
