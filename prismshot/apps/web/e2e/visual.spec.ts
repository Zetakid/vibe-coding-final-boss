import { expect, test } from "@playwright/test";

/**
 * Visual regression baselines. First run writes the reference PNGs under
 * `visual.spec.ts-snapshots/` — review and commit those, then re-run
 * `pnpm test:e2e:update-snapshots` any time an intentional visual change
 * needs a new baseline.
 */
async function freezeMotion(page: import("@playwright/test").Page) {
  // Kills CSS transitions/animations so hover/focus states and the
  // typing-animation caret can't land mid-frame and cause pixel flakiness.
  await page.addStyleTag({
    content: `*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }`,
  });
}

test.describe("visual regression", () => {
  test("editor default scene", async ({ page }) => {
    await page.goto("/editor");
    await expect(page.locator("[data-export-frame]")).toBeVisible();
    // Shiki highlights asynchronously — wait for real syntax-highlighted
    // text (not a plaintext placeholder) before snapshotting.
    await expect(page.getByText("export function").first()).toBeVisible();
    await freezeMotion(page);
    await expect(page).toHaveScreenshot("editor-default.png", {
      fullPage: false,
      mask: [page.locator("text=/^Saved$/")], // relative-time-ish status text
    });
  });

  test("design system page", async ({ page }) => {
    await page.goto("/design");
    await freezeMotion(page);
    await expect(page).toHaveScreenshot("design-system.png", { fullPage: true });
  });
});
