/**
 * Measures the JavaScript an invite page downloads (compressed, as sent over the network).
 *   npm run build && npm run start   (in another terminal)
 *   npm run measure:js -- http://localhost:3000/i/<slug>
 */
import { chromium } from "@playwright/test";

async function main() {
  const url = process.argv[2];
  if (!url) throw new Error("Usage: npm run measure:js -- <invite URL>");
  const browser = await chromium.launch(
    process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {},
  );
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
  const rows: { url: string; type: string; bytes: number; raw: number }[] = [];
  page.on("requestfinished", async (req) => {
    const res = await req.response();
    if (!res) return;
    const sizes = await req.sizes();
    const body = await res.body().catch(() => Buffer.alloc(0));
    rows.push({ url: req.url(), type: req.resourceType(), bytes: sizes.responseBodySize, raw: body.length });
  });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await browser.close();

  const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;
  const sum = (type: string) => rows.filter((r) => r.type === type).reduce((a, r) => [a[0] + r.bytes, a[1] + r.raw], [0, 0]);
  for (const type of ["script", "stylesheet", "font", "document"]) {
    const [wire, raw] = sum(type);
    console.log(`${type.padEnd(11)} ${kb(wire).padStart(9)} over the network  (${kb(raw)} uncompressed)`);
  }
  console.log("\nScripts:");
  for (const r of rows.filter((r) => r.type === "script").sort((a, b) => b.bytes - a.bytes)) {
    console.log(`  ${kb(r.bytes).padStart(9)}  ${new URL(r.url).pathname}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
