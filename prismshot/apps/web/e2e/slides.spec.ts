import { expect, test } from "@playwright/test";

test.describe("slides", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/editor");
    await expect(page.locator("[data-export-frame]")).toBeVisible();
  });

  test("adding a slide creates a second thumbnail and switches to it", async ({ page }) => {
    await expect(page.getByRole("button", { name: "Slide 1" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Slide 2" })).toHaveCount(0);

    await page.getByRole("button", { name: "Slide", exact: true }).click();

    await expect(page.getByRole("button", { name: "Slide 2" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Slide 2" })).toHaveAttribute("aria-current", "true");
  });

  test("clicking an earlier slide thumbnail switches the active slide back", async ({ page }) => {
    await page.getByRole("button", { name: "Slide", exact: true }).click();
    await expect(page.getByRole("button", { name: "Slide 2" })).toHaveAttribute("aria-current", "true");

    await page.getByRole("button", { name: "Slide 1" }).click();
    await expect(page.getByRole("button", { name: "Slide 1" })).toHaveAttribute("aria-current", "true");
  });
});
