import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`nearest centre shows Mumbai contact at ${width}px`, async ({ page, context }) => {
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: 19.076, longitude: 72.8777 });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.getByRole("button", { name: "Contact Nearest Centre" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "HKM Mumbai" })).toBeVisible();
    await expect(dialog.locator('a[href^="tel:"]')).toBeVisible();
    await dialog.getByRole("button", { name: "Close", exact: true }).click();
    await expect(dialog).not.toBeVisible();
  });
}

test("location denial explains the problem without redirecting", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "geolocation", { value: {
      getCurrentPosition: (_success: unknown, error: (value: { code: number }) => void) => error({ code: 1 }),
    }});
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Contact Nearest Centre" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("alert")).toContainText("Location access is blocked");
  await expect(dialog.getByRole("link", { name: "View all participating centres" })).toHaveAttribute("href", "/participating-temples");
  await expect(page).toHaveURL(/\/$/);
});

test("closing a pending location request ignores its late result", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "geolocation", { value: {
      getCurrentPosition: (success: (value: unknown) => void) => {
        (window as unknown as { finishLocation: () => void }).finishLocation = () => success({ coords: { latitude: 19.076, longitude: 72.8777 } });
      },
    }});
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Contact Nearest Centre" }).click();
  await expect(page.getByRole("status")).toContainText("Finding your nearest centre");
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.evaluate(() => (window as unknown as { finishLocation: () => void }).finishLocation());
  await expect(page.getByRole("dialog")).not.toBeVisible();
});
