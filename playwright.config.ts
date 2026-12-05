import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3100);
const BASE_URL = `http://localhost:${PORT}`;

// Tests run against a production build and a separate database (farha_test by default).
export const TEST_ENV = {
  DATABASE_URL: process.env.E2E_DATABASE_URL ?? "postgresql://postgres@localhost:5432/farha_test?schema=public",
  APP_URL: BASE_URL,
  INVITE_SECRET_KEY: "dGVzdC1pbnZpdGUta2V5LTMyLWJ5dGVzLWxvbmctISE=",
  SESSION_SECRET: "dGVzdC1zZXNzaW9uLXNlY3JldC0zMi1ieXRlcy0hISE=",
  SEED_HOST_PASSWORD: "farha-demo-2026",
};

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: [["list"]],
  globalSetup: "./tests/global-setup.ts",
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    // Small Android phone.
    ...devices["Pixel 5"],
    viewport: { width: 360, height: 740 },
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {},
  },
  projects: [{ name: "android-360", use: { browserName: "chromium" } }],
  webServer: {
    command: process.env.E2E_SKIP_BUILD ? `npx next start -p ${PORT}` : `npm run build && npx next start -p ${PORT}`,
    url: `${BASE_URL}/robots.txt`,
    timeout: 240_000,
    reuseExistingServer: false,
    env: { ...TEST_ENV, NODE_ENV: "production" },
  },
});
