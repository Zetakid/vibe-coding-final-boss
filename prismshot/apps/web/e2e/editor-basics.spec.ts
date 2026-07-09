import { expect, test } from "@playwright/test";

test.describe("editor basics", () => {
  test.beforeEach(async ({ page }) => {
    // Every test gets a clean profile — go straight to a fresh scene rather
    // than through the dashboard, since useProjectSync() adopts the default
    // scene as a new project when there's no `?p=` and nothing in storage.
    await page.goto("/editor");
    await expect(page.locator("[data-export-frame]")).toBeVisible();
  });

  test("adds a text element via the toolbar", async ({ page }) => {
    await page.getByRole("button", { name: "Add text" }).click();
    await expect(page.getByText("text element")).toBeVisible();
    await expect(page.locator("[data-element-id]")).toHaveCount(2); // default code element + new text
  });

  test("adds a shape via the shape dropdown", async ({ page }) => {
    await page.getByRole("button", { name: "Add shape" }).click();
    await page.getByRole("menuitem", { name: "Ellipse" }).click();
    await expect(page.getByText("shape element")).toBeVisible();
  });

  test("adds an arrow", async ({ page }) => {
    await page.getByRole("button", { name: "Add arrow" }).click();
    await expect(page.getByText("arrow element")).toBeVisible();
  });

  test("selecting an element then deleting it removes it from the canvas", async ({ page }) => {
    await page.getByRole("button", { name: "Add text" }).click();
    const before = await page.locator("[data-element-id]").count();

    await page.keyboard.press("Backspace");

    await expect(page.locator("[data-element-id]")).toHaveCount(before - 1);
    // Deselecting drops back to the canvas-level inspector.
    await expect(page.getByText("Canvas", { exact: true })).toBeVisible();
  });
});
