import { test, expect } from "playwright/test";
import AxeBuilder from "@axe-core/playwright";
import Database from "better-sqlite3";
import { TEST_DB_PATH } from "./global-setup.js";

test.describe("US1: Search Form on Index Page", () => {
  test.beforeAll(() => {
    const sqlite = new Database(TEST_DB_PATH);
    sqlite
      .prepare(
        "DELETE FROM units WHERE slug NOT IN ('guardsman', 'space-marine', 'terminator')"
      )
      .run();
    sqlite.close();
  });

  test("displays a search form with input and submit button", async ({
    page,
  }) => {
    await page.goto("/");
    const form = page.locator("form[role='search']");
    await expect(form).toBeVisible();
    await expect(form.locator("input[name='q']")).toBeVisible();
    await expect(form.locator("button[type='submit']")).toBeVisible();
  });

  test("search form is positioned between heading and unit listing", async ({
    page,
  }) => {
    await page.goto("/");
    const heading = page.locator("h1");
    const form = page.locator("form[role='search']");
    const unitList = page.locator(".unit-index__list");

    await expect(heading).toBeVisible();
    await expect(form).toBeVisible();
    await expect(unitList).toBeVisible();

    const headingBox = await heading.boundingBox();
    const formBox = await form.boundingBox();
    const listBox = await unitList.boundingBox();

    expect(headingBox!.y).toBeLessThan(formBox!.y);
    expect(formBox!.y).toBeLessThan(listBox!.y);
  });

  test("submitting navigates to search results with query parameter", async ({
    page,
  }) => {
    await page.goto("/");
    await page.locator("input[name='q']").fill("marine");
    await page.locator("button[type='submit']").click();

    await expect(page).toHaveURL(/\/search\?q=marine/);
  });

  test("form submits as GET request with shareable URL", async ({ page }) => {
    await page.goto("/");
    const form = page.locator("form[role='search']");
    await expect(form).toHaveAttribute("method", "get");
    await expect(form).toHaveAttribute("action", "/search");
  });

  test("home page with search form passes axe-core accessibility checks", async ({
    page,
  }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe("US2: Search Results Display", () => {
  test("shows matching unit when searching by name", async ({ page }) => {
    await page.goto("/search?q=marine");
    const cards = page.locator(".unit-card");
    await expect(cards).toHaveCount(1);
    await expect(cards.locator(".unit-card__name")).toHaveText("Space Marine");
  });

  test("shows matching unit when searching by description", async ({
    page,
  }) => {
    await page.goto("/search?q=imperium");
    const cards = page.locator(".unit-card");
    await expect(cards).toHaveCount(1);
    await expect(cards.locator(".unit-card__name")).toHaveText("Space Marine");
  });

  test("shows all matching units in alphabetical order", async ({ page }) => {
    await page.goto("/search?q=a");
    const cards = page.locator(".unit-card");
    await expect(cards).toHaveCount(3);

    const names = cards.locator(".unit-card__name");
    await expect(names).toHaveText([
      "Guardsman",
      "Space Marine",
      "Terminator",
    ]);
  });

  test("search is case-insensitive", async ({ page }) => {
    await page.goto("/search?q=GUARD");
    const cards = page.locator(".unit-card");
    await expect(cards).toHaveCount(1);
    await expect(cards.locator(".unit-card__name")).toHaveText("Guardsman");
  });

  test("displays heading with result count and search term", async ({
    page,
  }) => {
    await page.goto("/search?q=marine");
    const heading = page.locator("h1");
    await expect(heading).toHaveText(/1 result for .marine./);
  });

  test("displays heading with plural count for multiple results", async ({
    page,
  }) => {
    await page.goto("/search?q=a");
    const heading = page.locator("h1");
    await expect(heading).toHaveText(/3 results for .a./);
  });

  test("shows no-results message when nothing matches", async ({ page }) => {
    await page.goto("/search?q=xyz");
    const heading = page.locator("h1");
    await expect(heading).toHaveText(/0 results for .xyz./);

    const emptyMessage = page.locator(".search-results__empty");
    await expect(emptyMessage).toBeVisible();
    await expect(emptyMessage).toContainText("No units matched");
  });

  test("shows prompt message when no query parameter", async ({ page }) => {
    await page.goto("/search");
    const prompt = page.locator(".search-results__prompt");
    await expect(prompt).toBeVisible();
    await expect(prompt).toContainText("Enter a search term");
  });

  test("shows prompt message when query is empty string", async ({ page }) => {
    await page.goto("/search?q=");
    const prompt = page.locator(".search-results__prompt");
    await expect(prompt).toBeVisible();
    await expect(prompt).toContainText("Enter a search term");
  });

  test("shows prompt message when query is whitespace only", async ({
    page,
  }) => {
    await page.goto("/search?q=%20%20%20");
    const prompt = page.locator(".search-results__prompt");
    await expect(prompt).toBeVisible();
    await expect(prompt).toContainText("Enter a search term");
  });

  test("sets page title to include search term", async ({ page }) => {
    await page.goto("/search?q=marine");
    await expect(page).toHaveTitle("Search results for 'marine'");
  });

  test("sets generic page title when no query", async ({ page }) => {
    await page.goto("/search");
    await expect(page).toHaveTitle("Search");
  });

  test("search results page passes axe-core accessibility checks", async ({
    page,
  }) => {
    await page.goto("/search?q=marine");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe("US3: Search Result Summaries and Navigation", () => {
  test("Guardsman card shows correct stats without Inv and no description", async ({
    page,
  }) => {
    await page.goto("/search?q=a");
    const card = page.locator(".unit-card", { hasText: "Guardsman" });
    const table = card.locator(".unit-characteristics-table");

    const headers = table.locator("th");
    await expect(headers).toHaveText(["M", "T", "Sv", "W", "LD", "OC"]);

    const cells = table.locator("td");
    await expect(cells).toHaveText(["6", "3", "5", "1", "7", "2"]);

    await expect(card.locator(".unit-card__description")).toHaveCount(0);
  });

  test("Space Marine card shows correct stats and description preview", async ({
    page,
  }) => {
    await page.goto("/search?q=a");
    const card = page.locator(".unit-card", { hasText: "Space Marine" });
    const table = card.locator(".unit-characteristics-table");

    const headers = table.locator("th");
    await expect(headers).toHaveText(["M", "T", "Sv", "W", "LD", "OC"]);

    const cells = table.locator("td");
    await expect(cells).toHaveText(["6", "4", "3", "2", "6", "1"]);

    const description = card.locator(".unit-card__description");
    await expect(description).toHaveText(
      "A stalwart defender of the Imperium."
    );
  });

  test("Terminator card shows correct stats with Inv and no description", async ({
    page,
  }) => {
    await page.goto("/search?q=a");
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

    await expect(card.locator(".unit-card__description")).toHaveCount(0);
  });

  test("each result card links to the correct detail page", async ({
    page,
  }) => {
    await page.goto("/search?q=a");
    const links = page.locator(".unit-card__link");

    await expect(links.nth(0)).toHaveAttribute("href", "/unit/guardsman");
    await expect(links.nth(1)).toHaveAttribute("href", "/unit/space-marine");
    await expect(links.nth(2)).toHaveAttribute("href", "/unit/terminator");
  });

  test("clicking a result link navigates to the unit detail page", async ({
    page,
  }) => {
    await page.goto("/search?q=marine");
    await page
      .locator(".unit-card__link", { hasText: "Space Marine" })
      .click();

    await expect(page).toHaveURL("/unit/space-marine");
    await expect(page.locator("h1")).toHaveText("Space Marine");
  });
});

test.describe("US4: Search Again from Results Page", () => {
  test("search input is pre-filled with current query", async ({ page }) => {
    await page.goto("/search?q=marine");
    const input = page.locator("input[name='q']");
    await expect(input).toHaveValue("marine");
  });

  test("modifying the query and submitting shows updated results", async ({
    page,
  }) => {
    await page.goto("/search?q=marine");
    const input = page.locator("input[name='q']");
    await input.clear();
    await input.fill("terminator");
    await page.locator("button[type='submit']").click();

    await expect(page).toHaveURL(/\/search\?q=terminator/);
    const cards = page.locator(".unit-card");
    await expect(cards).toHaveCount(1);
    await expect(cards.locator(".unit-card__name")).toHaveText("Terminator");
  });

  test("search input is empty when no query provided", async ({ page }) => {
    await page.goto("/search");
    const input = page.locator("input[name='q']");
    await expect(input).toHaveValue("");
  });
});

test.describe("US5: Breadcrumb Navigation on Search Results Page", () => {
  test("displays breadcrumb with Home link and Search results label", async ({
    page,
  }) => {
    await page.goto("/search?q=marine");
    const nav = page.locator("nav[aria-label='Breadcrumb']");
    await expect(nav).toBeVisible();

    const homeLink = nav.locator("a.breadcrumb__link");
    await expect(homeLink).toHaveText("Home");
    await expect(homeLink).toHaveAttribute("href", "/");

    const currentPage = nav.locator("[aria-current='page']");
    await expect(currentPage).toHaveText("Search results");
  });

  test("breadcrumb is positioned above the search form", async ({ page }) => {
    await page.goto("/search?q=marine");
    const breadcrumb = page.locator("nav[aria-label='Breadcrumb']");
    const form = page.locator("form[role='search']");

    await expect(breadcrumb).toBeVisible();
    await expect(form).toBeVisible();

    const breadcrumbBox = await breadcrumb.boundingBox();
    const formBox = await form.boundingBox();

    expect(breadcrumbBox!.y).toBeLessThan(formBox!.y);
  });

  test("clicking Home link navigates to the home page", async ({ page }) => {
    await page.goto("/search?q=marine");
    const homeLink = page.locator(
      "nav[aria-label='Breadcrumb'] a.breadcrumb__link"
    );
    await homeLink.click();

    await expect(page).toHaveURL("/");
  });

  test("breadcrumb is present when no query is provided", async ({ page }) => {
    await page.goto("/search");
    const nav = page.locator("nav[aria-label='Breadcrumb']");
    await expect(nav).toBeVisible();
    await expect(nav.locator("a.breadcrumb__link")).toHaveText("Home");
    await expect(nav.locator("[aria-current='page']")).toHaveText(
      "Search results"
    );
  });

  test("breadcrumb is present when no results are found", async ({ page }) => {
    await page.goto("/search?q=xyz");
    const nav = page.locator("nav[aria-label='Breadcrumb']");
    await expect(nav).toBeVisible();
    await expect(nav.locator("a.breadcrumb__link")).toHaveText("Home");
    await expect(nav.locator("[aria-current='page']")).toHaveText(
      "Search results"
    );
  });

  test("search results page with breadcrumb passes axe-core accessibility checks", async ({
    page,
  }) => {
    await page.goto("/search?q=marine");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
