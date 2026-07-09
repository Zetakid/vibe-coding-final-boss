import { expect, test } from "@playwright/test";

test.describe("export", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/editor");
    await expect(page.locator("[data-export-frame]")).toBeVisible();
  });

  test("downloads a PNG of the whole canvas", async ({ page }) => {
    await page.getByRole("button", { name: "Export" }).click();
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("menuitem", { name: "1x" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.png$/);
  });

  test("downloads an SVG of the whole canvas", async ({ page }) => {
    await page.getByRole("button", { name: "Export" }).click();
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("menuitem", { name: "SVG — vector" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.svg$/);
  });
});
