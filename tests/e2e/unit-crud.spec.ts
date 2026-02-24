import { test, expect } from "playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function login(page: import("playwright/test").Page) {
  await page.goto("/admin/login");
  await page.fill('input[name="username"]', "test-admin");
  await page.fill('input[name="password"]', "password");
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/admin$/);
}

async function createUnit(
  page: import("playwright/test").Page,
  name: string,
  overrides: Record<string, string> = {}
) {
  await page.goto("/admin/unit/new");
  await page.fill('input[name="name"]', name);
  await page.fill('input[name="movement"]', overrides.movement ?? "6");
  await page.fill('input[name="toughness"]', overrides.toughness ?? "4");
  await page.fill('input[name="save"]', overrides.save ?? "3");
  await page.fill('input[name="wounds"]', overrides.wounds ?? "2");
  await page.fill('input[name="leadership"]', overrides.leadership ?? "6");
  await page.fill(
    'input[name="objectiveControl"]',
    overrides.objectiveControl ?? "1"
  );
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/admin\?flash=unit-created/);
}

test.describe("Unit CRUD", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("dashboard shows seeded units in a table", async ({ page }) => {
    const table = page.locator(".unit-table__table");
    await expect(table).toBeVisible();
    const rows = page.locator(".unit-table__link");
    await expect(rows.first()).toBeVisible();
  });

  test("dashboard has a create unit link", async ({ page }) => {
    const link = page.locator('a[href="/admin/unit/new"]');
    await expect(link).toBeVisible();
  });

  test("create a new unit", async ({ page }) => {
    const unitName = `E2E Unit ${Date.now()}`;
    await createUnit(page, unitName);

    await expect(page.locator('[role="status"]')).toContainText(
      "Unit created successfully"
    );
    await expect(page.locator(`text=${unitName}`)).toBeVisible();
  });

  test("create form shows validation errors for invalid data", async ({
    page,
  }) => {
    await page.goto("/admin/unit/new");

    await page.fill('input[name="name"]', "");
    await page.fill('input[name="movement"]', "6");
    await page.fill('input[name="toughness"]', "4");
    await page.fill('input[name="save"]', "3");
    await page.fill('input[name="wounds"]', "2");
    await page.fill('input[name="leadership"]', "6");
    await page.fill('input[name="objectiveControl"]', "1");

    await page.evaluate(() => {
      document.querySelector("form")?.setAttribute("novalidate", "");
    });
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/admin\/unit\/new/);
    await expect(page.locator('[role="alert"]').first()).toBeVisible();
  });

  test("edit a unit and see updated values", async ({ page }) => {
    const unitName = `Editable ${Date.now()}`;
    await createUnit(page, unitName);

    await page.locator(`a:has-text("${unitName}")`).click();

    await expect(page.locator('input[name="name"]')).toHaveValue(unitName);
    await expect(page.locator('input[name="slug"]')).toBeVisible();

    const newName = `${unitName} Modified`;
    await page.fill('input[name="name"]', newName);
    await page.click('button:has-text("Save Changes")');

    await expect(page).toHaveURL(/\/admin\?flash=unit-updated/);
    await expect(page.locator('[role="status"]')).toContainText(
      "Unit updated successfully"
    );
    await expect(page.locator(`text=${newName}`)).toBeVisible();
  });

  test("edit page shows validation errors for invalid data", async ({
    page,
  }) => {
    const unitName = `Validate ${Date.now()}`;
    await createUnit(page, unitName);

    await page.locator(`a:has-text("${unitName}")`).click();
    await page.fill('input[name="name"]', "");

    await page.evaluate(() => {
      document
        .querySelector(".unit-form-page__form")
        ?.setAttribute("novalidate", "");
    });
    await page.click('button:has-text("Save Changes")');

    await expect(page.locator('[role="alert"]').first()).toBeVisible();
  });

  test("delete a unit from the edit page", async ({ page }) => {
    const unitName = `Deletable ${Date.now()}`;
    await createUnit(page, unitName);

    await page.locator(`a:has-text("${unitName}")`).click();

    page.on("dialog", (dialog) => dialog.accept());
    await page.click('button:has-text("Delete Unit")');

    await expect(page).toHaveURL(/\/admin\?flash=unit-deleted/);
    await expect(page.locator('[role="status"]')).toContainText(
      "Unit deleted successfully"
    );
    await expect(page.locator(`text=${unitName}`)).not.toBeVisible();
  });

  test("non-existent unit ID returns 404", async ({ page }) => {
    const response = await page.goto("/admin/unit/99999");
    expect(response?.status()).toBe(404);
  });

  test("/admin page passes axe-core accessibility checks", async ({
    page,
  }) => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("/admin/unit/new page passes axe-core accessibility checks", async ({
    page,
  }) => {
    await page.goto("/admin/unit/new");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("/admin/unit/[id] page passes axe-core accessibility checks", async ({
    page,
  }) => {
    const editLink = page.locator(".unit-table__link").first();
    await editLink.click();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
