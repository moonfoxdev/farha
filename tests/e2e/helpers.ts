import { readFileSync } from "node:fs";
import { expect, type Page, type APIRequestContext } from "@playwright/test";

export type SeedKey =
  | "classicGoldAr"
  | "omaniHeritageEn"
  | "royalNightWomen"
  | "limits"
  | "closed"
  | "past"
  | "started"
  | "draft"
  | "dashboard";

let cache: Record<SeedKey, string> | null = null;
export function slug(key: SeedKey): string {
  cache ??= JSON.parse(readFileSync("tests/.seed.json", "utf8"));
  return cache![key];
}

let ipCounter = 0;
/** A distinct fake client IP per test, so rate limits don't leak between tests. */
export function freshIp(): string {
  ipCounter++;
  return `10.${process.pid % 250}.${Math.floor(ipCounter / 250)}.${ipCounter % 250}`;
}

export async function withFreshIp(page: Page) {
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": freshIp() });
}

export const DEMO = {
  classicGoldAr: { theme: "classic-gold", familyCode: null as string | null, pin: null as string | null },
  omaniHeritageEn: { theme: "omani-heritage", familyCode: "2468", pin: null },
  royalNightWomen: { theme: "royal-night", familyCode: null, pin: "1357" },
} as const;

export async function typeOnKeypad(page: Page, testId: string, digits: string) {
  for (const d of digits) await page.locator(`[data-testid="${testId}"] [data-key="${d}"]`).click();
}

export async function skipOpening(page: Page) {
  await page.getByTestId("skip").click();
  await expect(page.getByTestId("opening")).toBeHidden({ timeout: 1000 });
}

export async function expectNoHorizontalOverflow(page: Page) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth, "page is wider than the screen").toBeLessThanOrEqual(innerWidth);
}

export async function postRsvp(request: APIRequestContext, s: string, body: object, ip = freshIp()) {
  return request.post(`/api/invites/${s}/rsvp`, {
    data: body,
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
  });
}
