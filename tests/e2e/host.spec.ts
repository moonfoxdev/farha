import { expect, test, type Page } from "@playwright/test";
import { postRsvp, slug, withFreshIp } from "./helpers";

async function login(page: Page, password = "farha-demo-2026") {
  await withFreshIp(page);
  await page.goto("/lang?to=en&next=/login"); // dashboard in English for stable selectors
  await page.locator('input[name="email"]').fill("demo@farha.om");
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button").click();
}

test("dashboard requires login", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
});

test("wrong password is refused", async ({ page }) => {
  await login(page, "nope-nope");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});

test("host sees totals, guest list, deletes a reply, and can share on WhatsApp", async ({ page, request }) => {
  const s = slug("dashboard");
  await postRsvp(request, s, { status: "ATTENDING", guestCount: 3, name: "Salim", lang: "en" });
  await postRsvp(request, s, { status: "ATTENDING", guestCount: 2, name: "Aisha", lang: "en" });
  await postRsvp(request, s, { status: "NOT_ATTENDING", name: "Hamad", lang: "en" });

  await login(page);
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByText("Dashboard Test").locator("xpath=ancestor::li").getByTestId("manage-event").click();

  await expect(page.getByTestId("stat-people")).toHaveText("5");
  await expect(page.getByTestId("stat-not")).toHaveText("1");
  await expect(page.getByTestId("rsvp-row")).toHaveCount(3);

  await page.getByTestId("rsvp-row").filter({ hasText: "Salim" }).getByTestId("delete-rsvp").click();
  await expect(page.getByTestId("rsvp-row")).toHaveCount(2);
  await expect(page.getByTestId("stat-people")).toHaveText("2");

  const wa = await page.getByTestId("share-wa-en").getAttribute("href");
  expect(wa).toMatch(/^https:\/\/wa\.me\/\?text=/);
  expect(decodeURIComponent(wa!.split("text=")[1])).toContain(`/i/${s}/en`);
});

test("WhatsApp message includes the invite code and family code when enabled", async ({ page }) => {
  await login(page);
  await page.getByText("Noura's Wedding").locator("xpath=ancestor::li").getByTestId("manage-event").click();
  const ar = decodeURIComponent((await page.getByTestId("share-wa-ar").getAttribute("href"))!.split("text=")[1]);
  expect(ar).toContain("1357");
  expect(ar).toContain(`/i/${slug("royalNightWomen")}/ar`);

  await page.goto("/dashboard");
  await page.getByText("Khalid & Maryam").locator("xpath=ancestor::li").getByTestId("manage-event").click();
  const en = decodeURIComponent((await page.getByTestId("share-wa-en").getAttribute("href"))!.split("text=")[1]);
  expect(en).toContain("2468");
});

test("'Made with Farha' footer goes home with ref=invite", async ({ page }) => {
  await page.goto(`/i/${slug("classicGoldAr")}`);
  await page.getByTestId("skip").click();
  await page.getByTestId("farha-footer").click();
  await expect(page).toHaveURL(/\/\?ref=invite$/);
  await expect(page.getByTestId("brand")).toBeVisible();
});
