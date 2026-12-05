import { expect, test } from "@playwright/test";
import { freshIp, postRsvp, skipOpening, slug, typeOnKeypad, withFreshIp } from "./helpers";

// Server-side enforcement: these call the API directly, bypassing the UI entirely.
test.describe.serial("limits event: maxGuestsPerRsvp = 3, maxTotalRsvps = 5 people", () => {
  const s = () => slug("limits");

  test("more than maxGuestsPerRsvp is rejected", async ({ request }) => {
    const res = await postRsvp(request, s(), { status: "ATTENDING", guestCount: 4, lang: "en" });
    expect(res.status()).toBe(400);
    expect((await res.json()).error).toBe("too_many");
  });

  test("zero or negative guests are rejected", async ({ request }) => {
    for (const guestCount of [0, -2, 1.5]) {
      expect((await postRsvp(request, s(), { status: "ATTENDING", guestCount, lang: "en" })).status()).toBe(400);
    }
  });

  test("fills up to maxTotalRsvps and no further", async ({ request }) => {
    expect((await postRsvp(request, s(), { status: "ATTENDING", guestCount: 3, lang: "en" })).status()).toBe(201);

    const over = await postRsvp(request, s(), { status: "ATTENDING", guestCount: 3, lang: "en" });
    expect(over.status()).toBe(400);
    expect(await over.json()).toMatchObject({ error: "too_many", max: 2 });

    expect((await postRsvp(request, s(), { status: "ATTENDING", guestCount: 2, lang: "en" })).status()).toBe(201);

    const full = await postRsvp(request, s(), { status: "ATTENDING", guestCount: 1, lang: "en" });
    expect(full.status()).toBe(409);
    expect((await full.json()).error).toBe("full");
  });

  test("a full event still accepts \"can't make it\"", async ({ request }) => {
    expect((await postRsvp(request, s(), { status: "NOT_ATTENDING", guestCount: 0, lang: "en" })).status()).toBe(201);
  });

  test("the page shows the full state nicely", async ({ page }) => {
    await page.goto(`/i/${s()}`);
    await skipOpening(page);
    await expect(page.getByTestId("rsvp-full")).toBeVisible();
    await expect(page.getByTestId("rsvp-yes")).toHaveCount(0);
    await expect(page.getByTestId("rsvp-no")).toBeVisible();
  });

  test("concurrent replies cannot overfill", async ({ request }) => {
    // The event is already full; 10 simultaneous attempts must all fail.
    const results = await Promise.all(
      Array.from({ length: 10 }, () => postRsvp(request, s(), { status: "ATTENDING", guestCount: 1, lang: "en" })),
    );
    expect(results.every((r) => r.status() === 409)).toBe(true);
  });
});

test("closed RSVPs are rejected and shown nicely", async ({ request, page }) => {
  const res = await postRsvp(request, slug("closed"), { status: "ATTENDING", guestCount: 1, lang: "en" });
  expect(res.status()).toBe(409);
  expect((await res.json()).error).toBe("closed");
  await page.goto(`/i/${slug("closed")}`);
  await skipOpening(page);
  await expect(page.getByTestId("rsvp-closed")).toBeVisible();
});

test("family code is enforced on the server", async ({ request }) => {
  const s = slug("omaniHeritageEn");
  const missing = await postRsvp(request, s, { status: "ATTENDING", guestCount: 1, lang: "en" });
  expect(missing.status()).toBe(403);
  const wrong = await postRsvp(request, s, { status: "ATTENDING", guestCount: 1, familyCode: "1111", lang: "en" });
  expect((await wrong.json()).error).toBe("bad_code");
  const right = await postRsvp(request, s, { status: "ATTENDING", guestCount: 1, familyCode: "2468", lang: "en" });
  expect(right.status()).toBe(201);
});

test("wrong family code in the UI shows a friendly error", async ({ page }) => {
  await withFreshIp(page);
  await page.goto(`/i/${slug("omaniHeritageEn")}`);
  await skipOpening(page);
  await page.getByTestId("rsvp-yes").click();
  await typeOnKeypad(page, "family-keypad", "9999");
  await page.getByTestId("rsvp-send").click();
  await expect(page.getByTestId("rsvp-error")).toBeVisible();
});

test("password-protected invite rejects RSVPs without unlocking", async ({ request }) => {
  const res = await postRsvp(request, slug("royalNightWomen"), { status: "ATTENDING", guestCount: 1, lang: "ar" });
  expect(res.status()).toBe(403);
  expect((await res.json()).error).toBe("locked");
});

test("RSVP submissions are rate limited per device", async ({ request }) => {
  const ip = freshIp();
  const statuses: number[] = [];
  for (let i = 0; i < 6; i++) {
    statuses.push((await postRsvp(request, slug("classicGoldAr"), { status: "NOT_ATTENDING", lang: "ar" }, ip)).status());
  }
  expect(statuses.slice(0, 5).every((s) => s === 201)).toBe(true);
  expect(statuses[5]).toBe(429);
});

test("non-JSON and cross-site posts are refused", async ({ request }) => {
  const form = await request.post(`/api/invites/${slug("classicGoldAr")}/rsvp`, {
    form: { status: "ATTENDING", guestCount: "1" },
    headers: { "x-forwarded-for": freshIp() },
  });
  expect(form.status()).toBe(415);
  const cross = await request.post(`/api/invites/${slug("classicGoldAr")}/rsvp`, {
    data: { status: "ATTENDING", guestCount: 1 },
    headers: { "content-type": "application/json", origin: "https://evil.example", "x-forwarded-for": freshIp() },
  });
  expect(cross.status()).toBe(403);
});
