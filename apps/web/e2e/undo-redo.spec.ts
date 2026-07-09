import { expect, test } from "@playwright/test";

test.describe("undo / redo", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/editor");
    await expect(page.locator("[data-export-frame]")).toBeVisible();
  });

  test("undo removes the last-added element, redo brings it back", async ({ page }) => {
    const initialCount = await page.locator("[data-element-id]").count();

    await page.getByRole("button", { name: "Add text" }).click();
    await expect(page.locator("[data-element-id]")).toHaveCount(initialCount + 1);

    await page.keyboard.press("ControlOrMeta+z");
    await expect(page.locator("[data-element-id]")).toHaveCount(initialCount);

    await page.keyboard.press("ControlOrMeta+Shift+z");
    await expect(page.locator("[data-element-id]")).toHaveCount(initialCount + 1);
  });
});
