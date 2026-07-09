import { defineConfig, devices } from "@playwright/test";

/**
 * E2E + visual-regression config. Runs against a real `next dev` server
 * (Playwright starts it automatically) so tests exercise the actual app,
 * not a mock. Screenshot assertions (`toHaveScreenshot`) write baselines
 * under `e2e/*.spec.ts-snapshots/` on first run — commit those, then
 * `pnpm test:e2e:update-snapshots` to intentionally refresh them later.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    // Deterministic screenshots: real per-frame typing/reveal animation
    // timing would make pixel diffs flaky, so tests wait for stable UI
    // state (e.g. animation paused) before asserting rather than relying
    // on this alone — but disabling CSS transitions/animations globally
    // still removes a large source of incidental flakiness.
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.01 },
  },
});
