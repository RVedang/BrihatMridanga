import { expect, test } from "@playwright/test";

test("reports share one date filter and provide compact weekly details and scoped downloads", async ({
  page,
  request,
}) => {
  await page.goto("/reports?start=2026-01-01&end=2026-12-31");
  await expect(page.locator('input[name="start"]')).toHaveCount(1);
  await expect(
    page.getByRole("tab", { name: "Temple performance" }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("link", { name: "CSV", exact: true }),
  ).toHaveAttribute("href", /view=temples/);
  await page.getByRole("tab", { name: "Weekly reports", exact: true }).click();
  const panel = page.getByRole("tabpanel");
  await expect(panel.locator("thead th")).toHaveCount(5);
  await expect(
    panel.getByRole("button", { name: /Book details for/ }),
  ).toHaveCount(10);
  const details = panel
    .getByRole("button", { name: /Book details for/ })
    .first();
  await details.click();
  await expect(details).toHaveAttribute("aria-expanded", "true");
  await expect(panel.locator(".weekly-category-grid:visible dt")).toHaveCount(
    8,
  );
  await panel.getByRole("button", { name: "Next", exact: true }).click();
  await expect(panel.getByRole("navigation")).toContainText("11–20");
  await expect(panel.locator(".weekly-category-grid:visible")).toHaveCount(0);
  const url = await page
    .getByRole("link", { name: "CSV", exact: true })
    .getAttribute("href");
  expect(url).toContain("view=weekly");
  const response = await request.get(url!);
  expect(response.ok()).toBeTruthy();
  const csv = await response.text();
  expect(csv).toContain("Reporting week");
  expect(csv.split("\r\n").length).toBeGreaterThan(11);
  await page.getByRole("button", { name: "Download scope" }).click();
  await page.getByRole("option", { name: "All reports" }).click();
  await expect(
    page.getByRole("link", { name: "CSV", exact: true }),
  ).toHaveAttribute("href", /view=full/);
  await page.getByRole("tab", { name: "Monthly trends" }).click();
  await expect(panel).toContainText("month in which the reporting week ends");
  await page.getByRole("tab", { name: "Country summary" }).focus();
  await page.keyboard.press("Home");
  await expect(
    page.getByRole("tab", { name: "Temple performance" }),
  ).toBeFocused();
});

test("report filters apply date shortcuts and show an honest empty period", async ({
  page,
}) => {
  await page.goto("/reports?start=2026-01-01&end=2026-12-31");
  const filters = page.locator('form[aria-label="Report filters"]');
  const monthButton = filters.getByRole("button", {
    name: "This month",
    exact: true,
  });
  await monthButton.evaluate((button) =>
    window.scrollTo({
      top: window.scrollY + button.getBoundingClientRect().top - 180,
      behavior: "instant",
    }),
  );
  const scrollBefore = await page.evaluate(() => window.scrollY);
  expect(scrollBefore).toBeGreaterThan(0);
  await monthButton.click();
  const month = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).format(new Date());
  await expect(page).toHaveURL(new RegExp(`start=${month}-01`));
  await expect(filters).toHaveCount(1);
  await expect(filters.locator('input[name="start"]')).toHaveValue(
    `${month}-01`,
  );
  expect(await page.evaluate(() => window.scrollY)).toBeCloseTo(
    scrollBefore,
    0,
  );
  await filters.getByRole("button", { name: "This year", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`start=${month.slice(0, 4)}-01-01`));
  await expect(filters).toHaveCount(1);
  await expect(filters.locator('input[name="start"]')).toHaveValue(
    `${month.slice(0, 4)}-01-01`,
  );
  expect(await page.evaluate(() => window.scrollY)).toBeCloseTo(
    scrollBefore,
    0,
  );
  await page.goto("/reports?start=2025-01-01&end=2025-01-02");
  await page.getByRole("tab", { name: "Weekly reports", exact: true }).click();
  await expect(page.getByRole("tabpanel")).toContainText("No weekly reports");
  await expect(page.getByRole("tab", { name: "Daily records" })).toHaveCount(0);
});

test("report tabs fit mobile and desktop without page overflow", async ({
  page,
}) => {
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/reports?start=2026-01-01&end=2026-12-31");
    for (const name of [
      "Temple performance",
      "Weekly reports",
      "Monthly trends",
      "Country summary",
    ]) {
      await page.getByRole("tab", { name, exact: true }).click();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${name} at ${width}`,
      ).toBe(true);
    }
  }
});
