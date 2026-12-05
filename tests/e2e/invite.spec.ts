import { expect, test } from "@playwright/test";
import { DEMO, expectNoHorizontalOverflow, skipOpening, slug, typeOnKeypad, withFreshIp } from "./helpers";

// Every theme, in Arabic and English, on a 360×740 Android-sized screen.
for (const key of Object.keys(DEMO) as (keyof typeof DEMO)[]) {
  const demo = DEMO[key];
  for (const lang of ["ar", "en"] as const) {
    test.describe(`${demo.theme} · ${lang}`, () => {
      test.beforeEach(async ({ page }) => {
        await withFreshIp(page);
        await page.goto(`/i/${slug(key)}/${lang}`);
        if (demo.pin) {
          await expect(page.getByTestId("password-gate")).toBeVisible();
          await typeOnKeypad(page, "gate-keypad", demo.pin);
        }
        await expect(page.getByTestId("invite")).toBeAttached();
      });

      test("layout direction and language are set once on <html>", async ({ page }) => {
        await expect(page.locator("html")).toHaveAttribute("dir", lang === "ar" ? "rtl" : "ltr");
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
      });

      test("opening animation shows and Tap to skip works", async ({ page }) => {
        await expect(page.getByTestId("opening")).toBeVisible();
        await expect(page.getByTestId("skip")).toBeVisible();
        await skipOpening(page);
        await expect(page.getByTestId("invite-title")).toBeVisible();
      });

      test("no horizontal overflow", async ({ page }) => {
        await skipOpening(page);
        await expectNoHorizontalOverflow(page);
        await page.getByTestId("rsvp-yes").click();
        await expectNoHorizontalOverflow(page);
      });

      test("sections render: title, date, maps, countdown, consent, footer", async ({ page }) => {
        await skipOpening(page);
        await expect(page.getByTestId("invite-title")).not.toBeEmpty();
        await expect(page.getByTestId("event-date")).not.toBeEmpty();
        await expect(page.getByTestId("maps-button")).toHaveAttribute("href", /^https:\/\//);
        await expect(page.getByTestId("countdown")).toBeVisible();
        await expect(page.getByTestId("consent")).toBeVisible();
        await expect(page.getByTestId("farha-footer")).toHaveAttribute("href", /ref=invite/);
        if (key === "royalNightWomen") await expect(page.getByTestId("women-badge")).toBeVisible();
      });

      test("RSVP flow: attending with a guest count", async ({ page }) => {
        await skipOpening(page);
        await page.getByTestId("rsvp-yes").click();
        await expect(page.getByTestId("guest-count")).toBeVisible();
        await page.getByTestId("stepper").getByRole("button").last().click(); // +1 → 2 people
        await page.getByTestId("rsvp-name").fill(lang === "ar" ? "فاطمة" : "Fatma");
        if (demo.familyCode) {
          await expect(page.getByTestId("rsvp-send")).toBeDisabled();
          await typeOnKeypad(page, "family-keypad", demo.familyCode);
        }
        await page.getByTestId("rsvp-send").click();
        await expect(page.getByTestId("rsvp-done")).toBeVisible();
      });

      test("RSVP flow: can't make it", async ({ page }) => {
        await skipOpening(page);
        await page.getByTestId("rsvp-no").click();
        await expect(page.getByTestId("stepper")).toHaveCount(0);
        if (demo.familyCode) await typeOnKeypad(page, "family-keypad", demo.familyCode);
        await page.getByTestId("rsvp-send").click();
        await expect(page.getByTestId("rsvp-done")).toBeVisible();
      });
    });
  }
}

test("default language comes from the event (/i/<slug> without /ar or /en)", async ({ page }) => {
  await page.goto(`/i/${slug("classicGoldAr")}`);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.goto(`/i/${slug("omaniHeritageEn")}`);
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("language switch links to the other language", async ({ page }) => {
  await page.goto(`/i/${slug("classicGoldAr")}/ar`);
  await skipOpening(page);
  await page.getByTestId("lang-switch").click();
  await expect(page).toHaveURL(new RegExp(`/i/${slug("classicGoldAr")}/en$`));
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("opening ends by itself in under 3 seconds", async ({ page }) => {
  const start = Date.now();
  await page.goto(`/i/${slug("classicGoldAr")}`);
  await expect(page.getByTestId("opening")).toBeHidden({ timeout: 3500 });
  expect(Date.now() - start).toBeLessThan(3500);
});

test("reduced motion: no envelope movement, overlay gone within a second", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 360, height: 740 } });
  const page = await ctx.newPage();
  await page.goto(`/i/${slug("classicGoldAr")}`);
  const anim = await page.locator(".env-flap").evaluate((el) => getComputedStyle(el).animationName);
  expect(anim).toBe("none");
  await expect(page.getByTestId("opening")).toBeHidden({ timeout: 1200 });
  await ctx.close();
});

test("Arabic numerals setting is respected", async ({ page }) => {
  await page.goto(`/i/${slug("classicGoldAr")}/ar`); // seeded with ARABIC_INDIC
  await expect(page.getByTestId("event-date")).toContainText(/[٠-٩]/);
  await page.goto(`/i/${slug("omaniHeritageEn")}/ar`); // LATIN
  await expect(page.getByTestId("event-date")).toContainText(/[0-9]/);
});
