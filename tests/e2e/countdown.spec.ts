import { expect, test } from "@playwright/test";
import { skipOpening, slug } from "./helpers";

test("future event shows a live countdown", async ({ page }) => {
  await page.goto(`/i/${slug("classicGoldAr")}/en`);
  await skipOpening(page);
  const seconds = page.getByTestId("countdown").locator("div > div:first-child").nth(3);
  const first = await seconds.textContent();
  await expect(seconds).not.toHaveText(first!, { timeout: 2500 });
});

test("started event shows a friendly message", async ({ page }) => {
  await page.goto(`/i/${slug("started")}`);
  await skipOpening(page);
  await expect(page.getByTestId("countdown-started")).toBeVisible();
});

test("past event shows the ended message", async ({ page }) => {
  await page.goto(`/i/${slug("past")}`);
  await skipOpening(page);
  await expect(page.getByTestId("countdown-ended")).toBeVisible();
});
