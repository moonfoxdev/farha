import { execSync } from "node:child_process";
import { TEST_ENV } from "../playwright.config";

// Test database: apply migrations, then re-seed the demo events plus test-only events.
export default function globalSetup() {
  const env = { ...process.env, ...TEST_ENV, SEED_TEST_EVENTS: "1", SEED_OUTPUT: "tests/.seed.json" };
  execSync("npx prisma migrate deploy", { stdio: "inherit", env });
  execSync("npm run db:seed", { stdio: "inherit", env });
}
