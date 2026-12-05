import { expect, test } from "@playwright/test";
import { DEMO, freshIp, slug, typeOnKeypad, withFreshIp } from "./helpers";

for (const key of Object.keys(DEMO) as (keyof typeof DEMO)[]) {
  test(`${DEMO[key].theme}: invite sends noindex (header + meta)`, async ({ page }) => {
    const res = await page.goto(`/i/${slug(key)}`);
    expect(res?.headers()["x-robots-tag"]).toContain("noindex");
    expect(res?.headers()["x-robots-tag"]).toContain("nofollow");
    expect(res?.headers()["referrer-policy"]).toBe("no-referrer");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex.*nofollow|nofollow.*noindex/);
  });
}

test("language variants also send noindex", async ({ request }) => {
  for (const l of ["ar", "en"]) {
    const res = await request.get(`/i/${slug("classicGoldAr")}/${l}`);
    expect(res.headers()["x-robots-tag"]).toContain("noindex");
  }
});

test("robots.txt disallows /i/", async ({ request }) => {
  const body = await (await request.get("/robots.txt")).text();
  expect(body).toMatch(/Disallow: \/i\//);
});

test("slugs are readable + random suffix of 8+ chars", async () => {
  for (const key of Object.keys(DEMO) as (keyof typeof DEMO)[]) {
    expect(slug(key)).toMatch(/^[a-z0-9-]+-[a-z0-9]{8}$/);
  }
});

test("unknown and draft invites are 404 for guests", async ({ request }) => {
  expect((await request.get(`/i/ahmed-sara-zzzzzzzz`)).status()).toBe(404);
  expect((await request.get(`/i/${slug("draft")}`)).status()).toBe(404);
});

test("password gate: event details are not sent before the code is entered", async ({ request }) => {
  const html = await (await request.get(`/i/${slug("royalNightWomen")}`)).text();
  expect(html).toContain('data-testid="password-gate"');
  expect(html).not.toContain("نورة");
  expect(html).not.toContain("Noura");
  expect(html).not.toContain("صلالة");
});

test("password gate: wrong code shows an error, right code opens", async ({ page }) => {
  await withFreshIp(page);
  await page.goto(`/i/${slug("royalNightWomen")}`);
  await typeOnKeypad(page, "gate-keypad", "0000");
  await expect(page.getByTestId("gate-error")).not.toBeEmpty();
  await typeOnKeypad(page, "gate-keypad", "1357");
  await expect(page.getByTestId("invite")).toBeAttached();
});

test("password attempts are rate limited", async ({ request }) => {
  const ip = freshIp();
  const statuses: number[] = [];
  for (let i = 0; i < 7; i++) {
    const res = await request.post(`/api/invites/${slug("royalNightWomen")}/unlock`, {
      data: { pin: "0000" },
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
    });
    statuses.push(res.status());
  }
  expect(statuses.slice(0, 5)).toEqual([403, 403, 403, 403, 403]);
  expect(statuses.at(-1)).toBe(429);
});

test("women's and private events don't put names in link previews", async ({ request }) => {
  const html = await (await request.get(`/i/${slug("royalNightWomen")}`)).text();
  expect(html).not.toMatch(/og:title" content="[^"]*(نورة|Noura)/);
});
