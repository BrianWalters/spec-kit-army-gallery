import { test, expect } from "playwright/test";
import AxeBuilder from "@axe-core/playwright";
import Database from "better-sqlite3";
import { TEST_DB_PATH } from "./global-setup.js";

test.describe("Unit Index Page", () => {
  test.beforeAll(() => {
    const sqlite = new Database(TEST_DB_PATH);
    sqlite
      .prepare(
        "DELETE FROM units WHERE slug NOT IN ('guardsman', 'space-marine', 'terminator')"
      )
      .run();
    sqlite.close();
  });

  test("sets browser title to Units", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Units");
  });

  test("displays Units as the page heading", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText("Units");
  });

  test("displays three unit cards in alphabetical order", async ({ page }) => {
    await page.goto("/");
    const cards = page.locator(".unit-card");
    await expect(cards).toHaveCount(3);

    const names = cards.locator(".unit-card__name");
    await expect(names).toHaveText(["Guardsman", "Space Marine", "Terminator"]);
  });

  test("each unit name links to its detail page", async ({ page }) => {
    await page.goto("/");
    const links = page.locator(".unit-card__link");

    await expect(links.nth(0)).toHaveAttribute("href", "/unit/guardsman");
    await expect(links.nth(1)).toHaveAttribute("href", "/unit/space-marine");
    await expect(links.nth(2)).toHaveAttribute("href", "/unit/terminator");
  });

  test("clicking a unit link navigates to its detail page", async ({
    page,
  }) => {
    await page.goto("/");
    await page.locator(".unit-card__link", { hasText: "Space Marine" }).click();

    await expect(page).toHaveURL("/unit/space-marine");
    await expect(page.locator("h1")).toHaveText("Space Marine");
  });

  test("unit index page passes axe-core accessibility checks", async ({
    page,
  }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe("Unit Card Characteristics", () => {
  test("Guardsman card shows correct stats without Inv", async ({ page }) => {
    await page.goto("/");
    const card = page.locator(".unit-card", { hasText: "Guardsman" });
    const table = card.locator(".unit-characteristics-table");

    const headers = table.locator("th");
    await expect(headers).toHaveText(["M", "T", "Sv", "W", "LD", "OC"]);

    const cells = table.locator("td");
    await expect(cells).toHaveText(["6", "3", "5", "1", "7", "2"]);
  });

  test("Guardsman card shows no description", async ({ page }) => {
    await page.goto("/");
    const card = page.locator(".unit-card", { hasText: "Guardsman" });
    await expect(card.locator(".unit-card__description")).toHaveCount(0);
  });

  test("Space Marine card shows correct stats without Inv", async ({
    page,
  }) => {
    await page.goto("/");
    const card = page.locator(".unit-card", { hasText: "Space Marine" });
    const table = card.locator(".unit-characteristics-table");

    const headers = table.locator("th");
    await expect(headers).toHaveText(["M", "T", "Sv", "W", "LD", "OC"]);

    const cells = table.locator("td");
    await expect(cells).toHaveText(["6", "4", "3", "2", "6", "1"]);
  });

  test("Space Marine card shows truncated description", async ({ page }) => {
    await page.goto("/");
    const card = page.locator(".unit-card", { hasText: "Space Marine" });
    const description = card.locator(".unit-card__description");
    await expect(description).toHaveText(
      "A stalwart defender of the Imperium."
    );
  });

  test("Terminator card shows correct stats with Inv", async ({ page }) => {
    await page.goto("/");
    const card = page.locator(".unit-card", { hasText: "Terminator" });
    const table = card.locator(".unit-characteristics-table");

    const headers = table.locator("th");
    await expect(headers).toHaveText([
      "M",
      "T",
      "Sv",
      "W",
      "LD",
      "OC",
      "Inv",
    ]);

    const cells = table.locator("td");
    await expect(cells).toHaveText(["5", "5", "2", "3", "6", "1", "4"]);
  });

  test("Terminator card shows no description", async ({ page }) => {
    await page.goto("/");
    const card = page.locator(".unit-card", { hasText: "Terminator" });
    await expect(card.locator(".unit-card__description")).toHaveCount(0);
  });
});

test.describe("Unit Index Empty State", () => {
  let backedUpRows: unknown[];

  test.beforeAll(() => {
    const sqlite = new Database(TEST_DB_PATH);
    backedUpRows = sqlite.prepare("SELECT * FROM units").all();
    sqlite.prepare("DELETE FROM units").run();
    sqlite.close();
  });

  test.afterAll(() => {
    const sqlite = new Database(TEST_DB_PATH);
    const columns = Object.keys(backedUpRows[0] as Record<string, unknown>).join(", ");
    const placeholders = Object.keys(backedUpRows[0] as Record<string, unknown>)
      .map(() => "?")
      .join(", ");
    const stmt = sqlite.prepare(`INSERT INTO units (${columns}) VALUES (${placeholders})`);
    for (const row of backedUpRows) {
      stmt.run(...Object.values(row as Record<string, unknown>));
    }
    sqlite.close();
  });

  test("shows heading even when no units exist", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText("Units");
  });

  test("shows empty state message when no units exist", async ({ page }) => {
    await page.goto("/");
    const emptyMessage = page.locator(".unit-index__empty");
    await expect(emptyMessage).toBeVisible();
    await expect(emptyMessage).toHaveText("No units available.");
  });

  test("shows no unit cards when no units exist", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".unit-card")).toHaveCount(0);
  });

  test("empty state passes axe-core accessibility checks", async ({
    page,
  }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
